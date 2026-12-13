# AI-Agent-OS

Heartcore is the local orchestration core for a multi-model chatbot. The UI follows the layered concepts in the supplied references and shows each provider's response separately, with model attribution, status, latency, token usage, and a per-run pipeline trace.

The browser interface now opens as an Android-inspired Heartcore OS shell, with a launcher, app drawer, dock, quick settings, notification center, Settings, Model Center, and session Analytics. Settings can change the interface theme, motion preference, default AI mode, and local alert center. Device hardware controls require a native Android build and are not exposed by the browser shell.

The AI → ML → deep learning → generative AI → LLM concepts in the references are nested categories, not six independent model servers. In this build, NLP/context preparation, a small rule-based intent hint, provider routing, parallel generative inference, optional agent planning, and explainability form the six application layers. The actual learned ML/DL inference runs inside the provider models. No separately trained local ML model is bundled.

## Configure OpenAI, Claude, and Gemini

Copy `src/Heartcore.Api/appsettings.Example.json` to `src/Heartcore.Api/appsettings.Development.json`. Replace each `Model` with a model ID enabled for your account. The example contains these direct provider formats:

- `OpenAIResponses` — OpenAI Responses API at `https://api.openai.com/v1/responses`.
- `AnthropicMessages` — Claude Messages API at `https://api.anthropic.com/v1/messages`.
- `GeminiGenerateContent` — Gemini `generateContent` endpoint; `{model}` is substituted from the configured model ID.

Set API keys in the environment variables listed in the JSON. Do not put secret values in the config file. Provider API keys and usage are separate from consumer ChatGPT/Claude subscriptions and may incur provider charges.

## Run without cloud keys

The development config includes `Heartcore Local · Ollama` using Ollama's native chat API and the `qwen3.5:4b` model. Install Ollama from its [official Windows download](https://ollama.com/download/windows), then run `ollama pull qwen3.5:4b` once to download the model. The model files are stored in `.ollama-models/` (about 3.3 GB). Heartcore detects whether the local service and configured model are available; select it in chat when it reports ready.

On Windows, run `./start-heartcore.ps1` from this folder to start Ollama on its configured local port, start the .NET API, and open the chatbot. The script keeps Ollama bound to loopback and does not expose it to the network.

## Scroll interactions

The interface uses GSAP 3.15.1 with ScrollTrigger. Conversation cards reveal as they enter the chat scroller, the six pipeline layers respond to scrolling in the model rail, and the conversation-flow meter tracks chat scroll progress. The pinned browser builds and their license notice are in `vendor/gsap/`, so the motion does not depend on a live CDN. Scroll reveals respect the operating system's reduced-motion preference.

PowerShell example:

```powershell
$env:OLLAMA_HOST = "127.0.0.1:11435"
$env:OLLAMA_MODELS = Join-Path (Get-Location) ".ollama-models"
$env:ASPNETCORE_ENVIRONMENT = "Development"
$env:OPENAI_API_KEY = "your-openai-api-key"
$env:ANTHROPIC_API_KEY = "your-anthropic-api-key"
$env:GEMINI_API_KEY = "your-gemini-api-key"
dotnet run --project src/Heartcore.Api
```

Open `http://127.0.0.1:5180`. The listener is bound to loopback. Select the models to use, choose Balanced, AI/ML/DL, Agentic Plan, or Explainable mode, then send a message. Selected providers run in parallel; one provider failing does not discard the others' responses. Conversation context stays in the browser session and is not persisted by the app.

## Layers and current limits

1. **NLP & context:** trims input and passes recent user/assistant turns to providers.
2. **Intent routing:** a transparent keyword baseline labels a prompt (coding, analysis, explanation, planning, generation, or general). It is a routing hint, not a trained classifier.
3. **ML & deep learning:** the selected provider runs its learned model. Add a local ML.NET/ONNX runtime separately if local inference is needed.
4. **Generative models:** up to eight enabled endpoints are called concurrently.
5. **Agentic orchestration:** Agentic Plan mode asks models for a plan and unmet tool needs. It does not execute arbitrary tools or computer actions yet.
6. **Explainability:** the UI reports the intent hint, providers selected, each source model, completion/error, elapsed time, and token counts when provided. It does not expose hidden chain-of-thought.

The integrations use the current documented request shapes for the [OpenAI Responses API](https://platform.openai.com/docs/api-reference/responses), [Claude Messages API](https://platform.claude.com/docs/en/api/messages/create), and [Gemini generateContent API](https://ai.google.dev/gemini-api/docs/text-generation). They return completed responses rather than token-by-token streams; provider model IDs and account access change, so configure a model your own provider account currently supports.

This is a .NET 11 chatbot application, not a bootable OS kernel. Streaming, safe tool connectors, persistent storage, and actual trained local ML components are future stages.
