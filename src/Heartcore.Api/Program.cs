using System.Diagnostics;
using System.Net.Http.Headers;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls("http://127.0.0.1:5180");
builder.Services.AddHttpClient("model-provider", client => client.Timeout = TimeSpan.FromSeconds(90));

var app = builder.Build();
var workspaceRoot = Path.GetFullPath(Path.Combine(app.Environment.ContentRootPath, "..", ".."));

// Serve only the prototype's three assets; the rest of the workspace is not static content.
app.MapGet("/", () => Results.File(Path.Combine(workspaceRoot, "index.html"), "text/html"));
app.MapGet("/styles.css", () => Results.File(Path.Combine(workspaceRoot, "styles.css"), "text/css"));
app.MapGet("/app.js", () => Results.File(Path.Combine(workspaceRoot, "app.js"), "text/javascript"));
app.MapGet("/vendor/gsap.min.js", () => Results.File(Path.Combine(workspaceRoot, "vendor", "gsap", "gsap.min.js"), "text/javascript"));
app.MapGet("/vendor/ScrollTrigger.min.js", () => Results.File(Path.Combine(workspaceRoot, "vendor", "gsap", "ScrollTrigger.min.js"), "text/javascript"));

app.MapGet("/health", () => Results.Ok(new { status = "ready", service = "Heartcore" }));

app.MapGet("/api/providers", async (IConfiguration configuration, IHttpClientFactory clients,
    CancellationToken cancellationToken) =>
{
    var providers = configuration.GetSection("Heartcore:Providers").Get<List<ProviderConfig>>() ?? [];
    var status = await Task.WhenAll(providers.Select(async provider =>
    {
        var endpoint = ResolveEndpoint(provider);
        var key = string.IsNullOrWhiteSpace(provider.ApiKeyEnvironmentVariable)
            ? null : Environment.GetEnvironmentVariable(provider.ApiKeyEnvironmentVariable);
        var credentialAvailable = !provider.RequiresApiKey || !string.IsNullOrWhiteSpace(key);
        var runtimeAvailable = !provider.ApiType.Equals("OllamaOpenAICompatible", StringComparison.OrdinalIgnoreCase) ||
            await IsOllamaModelAvailable(provider, clients, cancellationToken);
        return new
        {
            provider.Name,
            provider.Model,
            provider.ApiType,
            provider.Enabled,
            configured = endpoint is not null,
            credentialAvailable,
            runtimeAvailable
        };
    }));
    return Results.Ok(status);
});

app.MapPost("/api/runs", async (RunRequest request, IConfiguration configuration,
    IHttpClientFactory clients, CancellationToken cancellationToken) =>
{
    if (string.IsNullOrWhiteSpace(request.Prompt))
        return Results.BadRequest(new { error = "Prompt is required." });
    if (request.Prompt.Length > 12000)
        return Results.BadRequest(new { error = "Prompt must be 12,000 characters or fewer." });
    if (request.History is { Count: > 20 })
        return Results.BadRequest(new { error = "History can contain at most 20 messages." });
    if (request.History?.Any(message => message.Role is not ("user" or "assistant") ||
            string.IsNullOrWhiteSpace(message.Content) || message.Content.Length > 18000) == true)
        return Results.BadRequest(new { error = "History messages must have a user or assistant role and contain 1–18,000 characters." });

    var configured = configuration.GetSection("Heartcore:Providers").Get<List<ProviderConfig>>() ?? [];
    var requested = request.Providers is { Count: > 0 }
        ? configured.Where(provider => request.Providers.Contains(provider.Name, StringComparer.OrdinalIgnoreCase))
        : configured;
    var providers = requested.Where(provider => provider.Enabled && !string.IsNullOrWhiteSpace(provider.Name) &&
        !string.IsNullOrWhiteSpace(provider.Model) && ResolveEndpoint(provider) is not null).Take(8).ToList();

    if (providers.Count == 0)
        return Results.Conflict(new { error = "No enabled, valid model providers are configured." });

    // NLP/context stage: normalize whitespace and keep recent messages role-tagged.
    var normalizedPrompt = request.Prompt.Trim();
    var intent = ClassifyIntent(normalizedPrompt);
    var history = request.History?.Select(message => new ChatMessage(message.Role, message.Content)).ToList() ?? [];
    history.Add(new ChatMessage("user", normalizedPrompt));
    var instructions = InstructionsFor(request.Mode, intent);

    // Provider calls start together; each result reports its own success or failure.
    var results = await Task.WhenAll(providers.Select(provider => CallProviderAsync(
        provider, history, instructions, configuration, clients, cancellationToken)));

    var layers = new[]
    {
        new LayerTrace("NLP & context", "complete", "Prepared the prompt and recent role-tagged conversation."),
        new LayerTrace("Intent routing", "complete", $"Rule-based hint: {intent.Label} ({intent.Confidence:P0})."),
        new LayerTrace("ML & deep learning", "provider", "Learned model inference runs inside each configured provider."),
        new LayerTrace("Generative models", "complete", $"Dispatched concurrently to {providers.Count} selected model(s)."),
        new LayerTrace("Agent orchestration", request.Mode == "agentic" ? "planning" : "ready", request.Mode == "agentic" ? "Planning mode is active; no external tools are executed." : "Planning mode is available when selected."),
        new LayerTrace("Explainability", "complete", "Returned model attribution, status, timing, and provider token counts when available.")
    };

    return Results.Ok(new RunResponse(
        Guid.NewGuid().ToString("N"), DateTimeOffset.UtcNow, request.Mode, intent.Label, layers, results,
        results.Where(result => result.Status == "completed").Select(result => result.DurationMs).DefaultIfEmpty().Max()));
});

app.Run();

static async Task<ModelResult> CallProviderAsync(ProviderConfig provider, List<ChatMessage> history,
    string instructions, IConfiguration configuration, IHttpClientFactory clients, CancellationToken cancellationToken)
{
    var timer = Stopwatch.StartNew();
    try
    {
        var endpoint = ResolveEndpoint(provider)!;
        using var message = new HttpRequestMessage(HttpMethod.Post, endpoint);
        var wireMessages = history.Select(item => new { role = item.Role, content = item.Content }).ToArray();
        object payload;

        switch (provider.ApiType.Trim().ToLowerInvariant())
        {
            case "openairesponses":
            case "openairesponsesapi":
                payload = new { model = provider.Model, instructions, input = wireMessages, max_output_tokens = provider.MaxOutputTokens, store = false };
                AddBearerKey(message, provider, configuration);
                break;
            case "anthropicmessages":
            case "claudemessages":
                payload = new
                {
                    model = provider.Model,
                    max_tokens = provider.MaxOutputTokens,
                    system = instructions,
                    messages = wireMessages
                };
                AddAnthropicKey(message, provider, configuration);
                message.Headers.TryAddWithoutValidation("anthropic-version", provider.ApiVersion ?? "2023-06-01");
                break;
            case "geminigeneratecontent":
            case "gemini":
                payload = new
                {
                    system_instruction = new { parts = new[] { new { text = instructions } } },
                    contents = history.Select(item => new
                    {
                        role = item.Role == "assistant" ? "model" : "user",
                        parts = new[] { new { text = item.Content } }
                    }),
                    generation_config = new { max_output_tokens = provider.MaxOutputTokens }
                };
                AddGeminiKey(message, provider, configuration);
                break;
            case "ollamachat":
            case "ollamaopenaicompatible":
                var ollamaMessages = new[] { new { role = "system", content = instructions } }
                    .Concat(wireMessages).ToArray();
                payload = new
                {
                    model = provider.Model,
                    messages = ollamaMessages,
                    stream = false,
                    think = false,
                    options = new { num_predict = provider.MaxOutputTokens }
                };
                break;
            case "openaichatcompletions":
            case "openaicompatible":
            default:
                var chatMessages = new[] { new { role = "system", content = instructions } }
                    .Concat(wireMessages).ToArray();
                payload = new { model = provider.Model, messages = chatMessages, stream = false };
                if (provider.RequiresApiKey) AddBearerKey(message, provider, configuration);
                break;
        }

        message.Content = JsonContent.Create(payload);
        using var response = await clients.CreateClient("model-provider").SendAsync(
            message, HttpCompletionOption.ResponseHeadersRead, cancellationToken);
        var body = await response.Content.ReadAsStringAsync(cancellationToken);
        timer.Stop();

        if (!response.IsSuccessStatusCode)
        {
            var safeBody = body.Length > 500 ? body[..500] : body;
            return new ModelResult(provider.Name, provider.Model, "failed", null,
                $"Provider returned {(int)response.StatusCode}: {safeBody}", timer.ElapsedMilliseconds, null);
        }

        using var document = JsonDocument.Parse(body);
        var parsed = ParseProviderResponse(provider.ApiType, document.RootElement);
        return new ModelResult(provider.Name, provider.Model, "completed", parsed.Answer, null,
            timer.ElapsedMilliseconds, parsed.TotalTokens);
    }
    catch (MissingApiKeyException exception)
    {
        timer.Stop();
        return new ModelResult(provider.Name, provider.Model, "failed", null,
            exception.Message, timer.ElapsedMilliseconds, null);
    }
    catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
    {
        timer.Stop();
        return new ModelResult(provider.Name, provider.Model, "failed", null,
            "Provider request timed out after 90 seconds.", timer.ElapsedMilliseconds, null);
    }
    catch (Exception exception) when (exception is HttpRequestException or JsonException or InvalidOperationException or UriFormatException)
    {
        timer.Stop();
        return new ModelResult(provider.Name, provider.Model, "failed", null,
            exception.Message, timer.ElapsedMilliseconds, null);
    }
}

static void AddBearerKey(HttpRequestMessage request, ProviderConfig provider, IConfiguration configuration) =>
    request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", RequireApiKey(provider, configuration));

static void AddAnthropicKey(HttpRequestMessage request, ProviderConfig provider, IConfiguration configuration) =>
    request.Headers.TryAddWithoutValidation("x-api-key", RequireApiKey(provider, configuration));

static void AddGeminiKey(HttpRequestMessage request, ProviderConfig provider, IConfiguration configuration) =>
    request.Headers.TryAddWithoutValidation("x-goog-api-key", RequireApiKey(provider, configuration));

static string RequireApiKey(ProviderConfig provider, IConfiguration configuration)
{
    var envName = provider.ApiKeyEnvironmentVariable;
    var apiKey = string.IsNullOrWhiteSpace(envName) ? null : Environment.GetEnvironmentVariable(envName);
    if (string.IsNullOrWhiteSpace(apiKey))
        throw new MissingApiKeyException($"Set the {envName ?? "provider API key"} environment variable to use this model.");
    return apiKey;
}

static string? ResolveEndpoint(ProviderConfig provider)
{
    if (string.IsNullOrWhiteSpace(provider.Endpoint)) return null;
    var endpoint = provider.Endpoint.Replace("{model}", Uri.EscapeDataString(provider.Model), StringComparison.OrdinalIgnoreCase);
    return Uri.TryCreate(endpoint, UriKind.Absolute, out var uri) && uri.Scheme is "https" or "http"
        ? uri.ToString() : null;
}

static async Task<bool> IsOllamaModelAvailable(ProviderConfig provider, IHttpClientFactory clients,
    CancellationToken cancellationToken)
{
    if (string.IsNullOrWhiteSpace(provider.HealthEndpoint)) return false;
    try
    {
        using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        timeout.CancelAfter(TimeSpan.FromSeconds(2));
        using var response = await clients.CreateClient("model-provider").GetAsync(provider.HealthEndpoint, timeout.Token);
        if (!response.IsSuccessStatusCode) return false;
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync(timeout.Token));
        return document.RootElement.TryGetProperty("models", out var models) && models.ValueKind == JsonValueKind.Array &&
            models.EnumerateArray().Any(item => item.TryGetProperty("name", out var name) &&
                string.Equals(name.GetString(), provider.Model, StringComparison.OrdinalIgnoreCase));
    }
    catch (Exception exception) when (exception is HttpRequestException or OperationCanceledException or JsonException)
    {
        return false;
    }
}

static (string Answer, int? TotalTokens) ParseProviderResponse(string apiType, JsonElement root)
{
    switch (apiType.Trim().ToLowerInvariant())
    {
        case "openairesponses":
        case "openairesponsesapi":
            if (root.TryGetProperty("output", out var output) && output.ValueKind == JsonValueKind.Array)
            {
                var text = output.EnumerateArray()
                    .Where(item => item.TryGetProperty("content", out _))
                    .SelectMany(item => item.GetProperty("content").EnumerateArray())
                    .Where(part => part.TryGetProperty("type", out var type) && type.GetString() == "output_text")
                    .Select(part => part.TryGetProperty("text", out var value) ? value.GetString() : null);
                var answer = string.Join("", text);
                if (!string.IsNullOrWhiteSpace(answer)) return (answer, ReadInteger(root, "usage", "total_tokens"));
            }
            break;
        case "anthropicmessages":
        case "claudemessages":
            if (root.TryGetProperty("content", out var anthropicContent) && anthropicContent.ValueKind == JsonValueKind.Array)
            {
                var answer = string.Join("", anthropicContent.EnumerateArray()
                    .Where(part => part.TryGetProperty("type", out var type) && type.GetString() == "text")
                    .Select(part => part.TryGetProperty("text", out var value) ? value.GetString() : null));
                if (!string.IsNullOrWhiteSpace(answer))
                    return (answer, SumIntegers(ReadInteger(root, "usage", "input_tokens"), ReadInteger(root, "usage", "output_tokens")));
            }
            break;
        case "geminigeneratecontent":
        case "gemini":
            if (root.TryGetProperty("candidates", out var candidates) && candidates.ValueKind == JsonValueKind.Array && candidates.GetArrayLength() > 0 &&
                candidates[0].TryGetProperty("content", out var geminiContent) && geminiContent.TryGetProperty("parts", out var parts))
            {
                var answer = string.Join("", parts.EnumerateArray()
                    .Where(part => part.TryGetProperty("text", out _))
                    .Select(part => part.GetProperty("text").GetString()));
                if (!string.IsNullOrWhiteSpace(answer))
                    return (answer, SumIntegers(ReadInteger(root, "usageMetadata", "promptTokenCount"), ReadInteger(root, "usageMetadata", "candidatesTokenCount")));
            }
            break;
        case "ollamachat":
        case "ollamaopenaicompatible":
            if (root.TryGetProperty("message", out var ollamaMessage) &&
                ollamaMessage.TryGetProperty("content", out var ollamaContent))
            {
                var answer = ollamaContent.GetString();
                if (!string.IsNullOrWhiteSpace(answer))
                    return (answer, SumIntegers(ReadRootInteger(root, "prompt_eval_count"), ReadRootInteger(root, "eval_count")));
            }
            break;
        default:
            if (root.TryGetProperty("choices", out var choices) && choices.ValueKind == JsonValueKind.Array && choices.GetArrayLength() > 0 &&
                choices[0].TryGetProperty("message", out var message) && message.TryGetProperty("content", out var content))
            {
                var answer = content.ValueKind == JsonValueKind.String ? content.GetString() :
                    content.ValueKind == JsonValueKind.Array
                        ? string.Join("", content.EnumerateArray().Where(part => part.TryGetProperty("text", out _)).Select(part => part.GetProperty("text").GetString()))
                        : null;
                if (!string.IsNullOrWhiteSpace(answer)) return (answer, ReadInteger(root, "usage", "total_tokens"));
            }
            break;
    }

    throw new JsonException("The provider response did not contain a recognized text answer.");
}

static int? ReadInteger(JsonElement root, string objectName, string propertyName) =>
    root.TryGetProperty(objectName, out var parent) && parent.TryGetProperty(propertyName, out var value) && value.TryGetInt32(out var count)
        ? count : null;

static int? ReadRootInteger(JsonElement root, string propertyName) =>
    root.TryGetProperty(propertyName, out var value) && value.TryGetInt32(out var count) ? count : null;

static int? SumIntegers(int? left, int? right) => left.HasValue && right.HasValue ? left.Value + right.Value : null;

static (string Label, double Confidence) ClassifyIntent(string prompt)
{
    var normalized = prompt.ToLowerInvariant();
    if (ContainsAny(normalized, "code", "bug", "program", "script", "api")) return ("coding", 0.72);
    if (ContainsAny(normalized, "compare", "analyze", "analysis", "evaluate", "tradeoff")) return ("analysis", 0.70);
    if (ContainsAny(normalized, "explain", "what is", "how does", "teach", "why")) return ("explanation", 0.68);
    if (ContainsAny(normalized, "plan", "steps", "organize", "schedule", "goal")) return ("planning", 0.66);
    if (ContainsAny(normalized, "write", "draft", "create", "generate", "story")) return ("generation", 0.65);
    return ("general", 0.42);
}

static bool ContainsAny(string text, params string[] terms) => terms.Any(term => text.Contains(term, StringComparison.Ordinal));

static string InstructionsFor(string mode, (string Label, double Confidence) intent)
{
    var baseInstruction = $"You are a helpful assistant in Heartcore. The task intent hint is '{intent.Label}'; treat it as a hint, not a fact. Answer the user's latest message using the provided conversation.";
    return mode.Trim().ToLowerInvariant() switch
    {
        "explainable" => baseInstruction + " Give a concise, checkable rationale, state assumptions and uncertainty, and list sources when you actually used sources. Do not reveal hidden chain-of-thought.",
        "agentic" => baseInstruction + " Work in agent-planning mode: identify the goal, give a short ordered plan, name any tools or information needed, and state what remains unverified. Do not claim to execute tools or actions that are not available.",
        "ml-dl" => baseInstruction + " When relevant, explain whether the solution uses AI, machine learning, deep learning, generative models, or language processing, and distinguish these concepts accurately.",
        _ => baseInstruction + " Be direct, accurate, and clear."
    };
}

sealed record ProviderConfig
{
    public string Name { get; init; } = "";
    public string Model { get; init; } = "";
    public string ApiType { get; init; } = "OpenAICompatible";
    public string Endpoint { get; init; } = "";
    public string? ApiKeyEnvironmentVariable { get; init; }
    public string? ApiVersion { get; init; }
    public string? HealthEndpoint { get; init; }
    public int MaxOutputTokens { get; init; } = 2048;
    public bool RequiresApiKey { get; init; } = true;
    public bool Enabled { get; init; } = true;
}

sealed record RunRequest(string Prompt, List<string>? Providers = null, List<ChatMessage>? History = null, string Mode = "general");
sealed record ChatMessage(string Role, string Content);
sealed record LayerTrace(string Name, string Status, string Detail);
sealed record ModelResult(string Provider, string Model, string Status, string? Answer,
    string? Error, long DurationMs, int? TotalTokens);
sealed record RunResponse(string RunId, DateTimeOffset CompletedAt, string Mode, string DetectedIntent,
    LayerTrace[] Layers, ModelResult[] Results, long SlowestModelMs);
sealed class MissingApiKeyException(string message) : Exception(message);
