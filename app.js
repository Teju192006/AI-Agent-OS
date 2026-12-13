const providersUrl = '/api/providers';
const runUrl = '/api/runs';
const history = [];
let providers = [];
let selectedProviders = new Set();
let busy = false;
const providerReady = (provider) => provider.credentialAvailable && provider.runtimeAvailable;
const recentRuns = [];
let activeSystemApp = 'home';
let settingsSection = 'general';
const preferenceDefaults = { theme: 'dark', reduceMotion: false, notifications: true, defaultMode: 'general' };
let osPreferences = (() => {
  try { return { ...preferenceDefaults, ...JSON.parse(localStorage.getItem('heartcore-os-preferences') || '{}') }; }
  catch { return { ...preferenceDefaults }; }
})();

function motionReduced() {
  return osPreferences.reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const elements = {
  welcome: document.querySelector('#welcome'),
  messages: document.querySelector('#messages'),
  scroll: document.querySelector('#conversationScroll'),
  toggles: document.querySelector('#modelToggles'),
  railModels: document.querySelector('#railModels'),
  modelCount: document.querySelector('#modelCount'),
  railModelCount: document.querySelector('#railModelCount'),
  prompt: document.querySelector('#promptInput'),
  form: document.querySelector('#chatForm'),
  send: document.querySelector('#sendButton'),
  hint: document.querySelector('#composerHint'),
  status: document.querySelector('#serviceStatus'),
  statusLight: document.querySelector('#statusLight'),
  selectAll: document.querySelector('#selectAll'),
  mode: document.querySelector('#modeSelect'),
  recent: document.querySelector('#recentList'),
  rail: document.querySelector('#models'),
  progress: document.querySelector('#conversationProgress'),
  progressFill: document.querySelector('#scrollProgress'),
  progressReadout: document.querySelector('#scrollReadout')
};

let messageRevealId = 0;

function scrollToBottom() {
  requestAnimationFrame(() => { elements.scroll.scrollTop = elements.scroll.scrollHeight; });
}

function setConversationProgress(progress) {
  const percent = Math.round(Math.max(0, Math.min(1, progress)) * 100);
  elements.progress?.setAttribute('aria-valuenow', String(percent));
  if (elements.progressReadout) elements.progressReadout.textContent = `${percent}%`;
  if (window.gsap && elements.progressFill) gsap.set(elements.progressFill, { scaleX: percent / 100 });
  else if (elements.progressFill) elements.progressFill.style.transform = `scaleX(${percent / 100})`;
}

function refreshConversationProgress() {
  const range = elements.scroll.scrollHeight - elements.scroll.clientHeight;
  setConversationProgress(range > 0 ? elements.scroll.scrollTop / range : 0);
}

function refreshScrollTriggers() {
  if (window.ScrollTrigger && !motionReduced()) {
    requestAnimationFrame(() => ScrollTrigger.refresh());
  } else {
    refreshConversationProgress();
  }
}

function revealMessageOnScroll(node) {
  if (!window.gsap || !window.ScrollTrigger || motionReduced()) return;
  const id = `heartcore-message-${messageRevealId++}`;
  gsap.fromTo(node, { autoAlpha: 0, y: 18 }, {
    autoAlpha: 1,
    y: 0,
    duration: 0.55,
    ease: 'power2.out',
    scrollTrigger: {
      id,
      trigger: node,
      scroller: elements.scroll,
      start: 'top 94%',
      toggleActions: 'play none none none',
      once: true
    }
  });
}

function setupScrollInteractions() {
  const reducedMotion = motionReduced();
  if (!window.gsap || !window.ScrollTrigger || reducedMotion) {
    elements.scroll.addEventListener('scroll', refreshConversationProgress, { passive: true });
    window.addEventListener('resize', refreshConversationProgress, { passive: true });
    refreshConversationProgress();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add('(min-width: 1px)', () => {
    ScrollTrigger.create({
      id: 'heartcore-conversation-flow',
      scroller: elements.scroll,
      start: 0,
      end: () => Math.max(1, elements.scroll.scrollHeight - elements.scroll.clientHeight),
      invalidateOnRefresh: true,
      onUpdate: (self) => setConversationProgress(self.progress),
      onRefresh: (self) => setConversationProgress(self.progress)
    });

    gsap.utils.toArray('#welcome .suggestion').forEach((card, index) => {
      gsap.fromTo(card, { autoAlpha: 0.45 }, {
        autoAlpha: 1,
        ease: 'none',
        scrollTrigger: {
          id: `heartcore-welcome-${index}`,
          trigger: card,
          scroller: elements.scroll,
          start: 'top 96%',
          end: 'top 72%',
          scrub: 0.35,
          invalidateOnRefresh: true
        }
      });
    });

    const railMedia = gsap.matchMedia();
    railMedia.add('(min-width: 761px)', () => {
      gsap.utils.toArray('.layer-step').forEach((step, index) => {
        gsap.fromTo(step, { autoAlpha: 0.4, y: 16 }, {
          autoAlpha: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            id: `heartcore-layer-${index}`,
            trigger: step,
            scroller: elements.rail,
            start: 'top 96%',
            end: 'top 68%',
            scrub: 0.4,
            invalidateOnRefresh: true,
            onToggle: (self) => step.classList.toggle('in-view', self.isActive)
          }
        });
      });
      return () => {
        elements.rail.querySelectorAll('.layer-step').forEach((step) => step.classList.remove('in-view'));
      };
    });

    requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      railMedia.revert();
      ScrollTrigger.getAll()
        .filter((trigger) => String(trigger.vars.id || '').startsWith('heartcore-'))
        .forEach((trigger) => trigger.kill());
      gsap.set(['#welcome .suggestion', '.layer-step', '#scrollProgress'], { clearProps: 'all' });
    };
  });
}

function clearMessageScrollTriggers() {
  if (!window.ScrollTrigger) return;
  ScrollTrigger.getAll()
    .filter((trigger) => String(trigger.vars.id || '').startsWith('heartcore-message-'))
    .forEach((trigger) => trigger.kill());
}

function setServiceState(online, text) {
  elements.status.textContent = text;
  elements.statusLight.classList.toggle('online', online);
  elements.statusLight.classList.toggle('offline', !online);
  document.querySelector('.secure-label').innerHTML = online
    ? '<i></i> Local service online'
    : '<i></i> Service offline';
}

function makeRailModel(provider) {
  const card = document.createElement('div');
  card.className = `rail-model ${providerReady(provider) ? '' : provider.runtimeAvailable ? 'missing-key' : 'offline'}`;
  const glyph = document.createElement('span');
  glyph.className = 'rail-glyph';
  glyph.textContent = (provider.name || '?').trim().charAt(0).toUpperCase();
  const info = document.createElement('span');
  info.className = 'rail-model-info';
  const name = document.createElement('b');
  name.textContent = provider.name;
  const model = document.createElement('small');
  model.textContent = !provider.runtimeAvailable
    ? 'Local runtime/model is offline'
    : !provider.credentialAvailable ? 'API key environment variable missing' : `${provider.apiType} · ${provider.model}`;
  if (!provider.credentialAvailable || !provider.runtimeAvailable) model.classList.add('key-needed');
  info.append(name, model);
  const ready = document.createElement('i');
  ready.className = 'rail-ready';
  card.append(glyph, info, ready);
  return card;
}

function renderProviders() {
  elements.modelCount.textContent = String(providers.length);
  const readyCount = providers.filter(providerReady).length;
  elements.railModelCount.textContent = `${readyCount} ready · ${providers.length} configured`;
  elements.toggles.replaceChildren();
  elements.railModels.replaceChildren();

  if (!providers.length) {
    elements.toggles.innerHTML = '<span class="loading-models">No providers configured</span>';
    const empty = document.createElement('div');
    empty.className = 'rail-empty';
    empty.append('Add a cloud API key or start Ollama. Configure providers in ');
    const code = document.createElement('code');
    code.textContent = 'appsettings.Development.json';
    empty.append(code, ' to start chatting.');
    elements.railModels.append(empty);
    elements.prompt.disabled = true;
    elements.send.disabled = true;
    elements.hint.textContent = 'Add provider settings and API keys, then restart Heartcore';
    elements.selectAll.hidden = true;
    return;
  }

  providers.forEach((provider) => {
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.dataset.providerName = provider.name;
    toggle.className = `model-toggle ${providerReady(provider) ? 'selected' : 'unavailable'}`;
    toggle.textContent = `${provider.name}${!provider.runtimeAvailable ? ' · offline' : !provider.credentialAvailable ? ' · key needed' : ''}`;
    toggle.disabled = !providerReady(provider);
    toggle.setAttribute('aria-pressed', String(providerReady(provider)));
    toggle.addEventListener('click', () => {
      if (busy) return;
      if (!providerReady(provider)) return;
      if (selectedProviders.has(provider.name)) selectedProviders.delete(provider.name);
      else selectedProviders.add(provider.name);
      toggle.classList.toggle('selected', selectedProviders.has(provider.name));
      toggle.setAttribute('aria-pressed', String(selectedProviders.has(provider.name)));
      const ready = providers.filter(providerReady).length;
      elements.selectAll.hidden = selectedProviders.size === ready;
      updateSendAvailability();
    });
    elements.toggles.append(toggle);
    elements.railModels.append(makeRailModel(provider));
  });

  selectedProviders = new Set(providers.filter(providerReady).map((provider) => provider.name));
  elements.prompt.disabled = selectedProviders.size === 0;
  elements.prompt.placeholder = 'Message Heartcore…';
  elements.hint.textContent = selectedProviders.size
    ? 'Your message will run across every selected model'
    : 'Set a cloud API key or start the configured local Ollama model';
  elements.selectAll.hidden = providers.length === 0 || selectedProviders.size === readyCount;
  updateSendAvailability();
}

function updateSendAvailability() {
  const readyCount = providers.filter(providerReady).length;
  elements.send.disabled = busy || readyCount === 0 || selectedProviders.size === 0 || !elements.prompt.value.trim();
  elements.prompt.disabled = busy || readyCount === 0;
}

async function refreshConnection() {
  try {
    const health = await fetch('/health', { cache: 'no-store' });
    if (!health.ok) throw new Error('Heartcore did not respond');
    const providerResponse = await fetch(providersUrl, { cache: 'no-store' });
    if (!providerResponse.ok) throw new Error('Could not load model connections');
    const configured = await providerResponse.json();
    providers = configured.filter((provider) => provider.enabled && provider.configured);
    selectedProviders = new Set(providers.filter(providerReady).map((provider) => provider.name));
    setServiceState(true, 'Heartcore online');
    renderProviders();
    refreshOSDashboard();
  } catch {
    providers = [];
    selectedProviders.clear();
    setServiceState(false, 'Heartcore offline');
    renderProviders();
    elements.toggles.innerHTML = '<span class="loading-models">Start the .NET service to connect</span>';
    refreshOSDashboard();
  }
}

function addUserMessage(text) {
  const fragment = document.querySelector('#userMessageTemplate').content.cloneNode(true);
  fragment.querySelector('time').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  fragment.querySelector('.user-bubble').textContent = text;
  const message = fragment.querySelector('.message');
  elements.messages.append(fragment);
  revealMessageOnScroll(message);
}

function responseCard(result) {
  const card = document.createElement('article');
  card.className = `response-card ${result.status === 'completed' ? '' : 'failed'}`;
  const head = document.createElement('div');
  head.className = 'response-head';
  const glyph = document.createElement('span');
  glyph.className = 'provider-glyph';
  glyph.textContent = (result.provider || '?').trim().charAt(0).toUpperCase();
  const providerName = document.createElement('b');
  providerName.textContent = result.provider || 'Unknown provider';
  const modelName = document.createElement('span');
  modelName.className = 'response-model';
  modelName.textContent = result.model || '';
  const state = document.createElement('i');
  state.className = 'response-state';
  head.append(glyph, providerName, modelName, state);

  const content = document.createElement('div');
  content.className = `response-content ${result.status === 'completed' ? '' : 'error'}`;
  content.textContent = result.status === 'completed'
    ? (result.answer || '(The model returned an empty response.)')
    : (result.error || 'This model could not complete the request.');

  const foot = document.createElement('div');
  foot.className = 'response-foot';
  const status = document.createElement('span');
  status.textContent = result.status === 'completed' ? 'COMPLETED' : 'FAILED';
  const duration = document.createElement('span');
  duration.textContent = `${result.durationMs ?? 0} ms`;
  foot.append(status, duration);
  if (Number.isInteger(result.totalTokens)) {
    const tokens = document.createElement('span');
    tokens.textContent = `${result.totalTokens} tokens`;
    foot.append(tokens);
  }
  card.append(head, content, foot);
  return card;
}

function showLoadingCard(target) {
  const loading = document.createElement('div');
  loading.className = 'typing-card';
  const spinner = document.createElement('i');
  spinner.className = 'typing-dot';
  loading.append(spinner, `Heartcore is asking ${selectedProviders.size} model${selectedProviders.size === 1 ? '' : 's'} in parallel…`);
  target.append(loading);
  return loading;
}

function setLayersWorking(working) {
  document.querySelectorAll('.layer-state').forEach((state) => {
    state.classList.toggle('working', working);
  });
}

function addTurnHeading(turn, response) {
  const results = Array.isArray(response.results) ? response.results : [];
  const intent = response.detectedIntent ? ` · intent: ${response.detectedIntent}` : '';
  turn.querySelector('.turn-meta').textContent = `${response.mode || elements.mode.value} · ${results.filter((item) => item.status === 'completed').length} of ${results.length} models responded · ${response.slowestModelMs ?? 0} ms slowest${intent}`;
  const grid = turn.querySelector('.response-grid');
  results.forEach((result) => grid.append(responseCard(result)));
  const traceList = turn.querySelector('.trace-list');
  (response.layers || []).forEach((layer) => {
    const row = document.createElement('div');
    row.className = 'trace-row';
    const label = document.createElement('b');
    label.textContent = `${layer.name} · ${layer.status}`;
    const detail = document.createElement('span');
    detail.textContent = layer.detail;
    row.append(label, detail);
    traceList.append(row);
  });
  const copyButton = turn.querySelector('.copy-all');
  copyButton.addEventListener('click', async () => {
    const text = results.map((item) => `${item.provider} (${item.model})\n${item.answer || item.error || ''}`).join('\n\n---\n\n');
    try {
      await navigator.clipboard.writeText(text);
      copyButton.textContent = 'Copied';
      window.setTimeout(() => { copyButton.textContent = 'Copy all'; }, 1200);
    } catch {
      copyButton.textContent = 'Copy unavailable';
      window.setTimeout(() => { copyButton.textContent = 'Copy all'; }, 1500);
    }
  });
}

async function sendMessage(text) {
  if (busy || !text.trim() || selectedProviders.size === 0) return;
  const prompt = text.trim();
  busy = true;
  setLayersWorking(true);
  elements.welcome.hidden = true;
  addUserMessage(prompt);
  const turn = document.querySelector('#assistantTurnTemplate').content.cloneNode(true);
  const turnSection = turn.querySelector('.assistant-turn');
  const loading = showLoadingCard(turnSection.querySelector('.response-grid'));
  elements.messages.append(turn);
  revealMessageOnScroll(turnSection);
  elements.prompt.value = '';
  resizePrompt();
  document.querySelectorAll('.model-toggle').forEach((button) => { button.disabled = true; });
  updateSendAvailability();
  scrollToBottom();
  refreshScrollTriggers();

  try {
    const response = await fetch(runUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, providers: [...selectedProviders], history: history.slice(-20), mode: elements.mode.value })
    });
    const result = await response.json().catch(() => ({}));
    loading.remove();
    if (!response.ok) {
      recentRuns.unshift({ at: new Date(), mode: elements.mode.value, intent: 'routing error', durationMs: 0, succeeded: 0, total: 1 });
      refreshOSDashboard();
      addTurnHeading(turnSection, { results: [{ provider: 'Heartcore', model: 'Routing', status: 'failed', error: result.error || `Request failed (${response.status})`, durationMs: 0 }] });
      return;
    }
    recentRuns.unshift({
      at: new Date(result.createdAt || Date.now()),
      mode: result.mode || elements.mode.value,
      intent: result.intent || 'general',
      durationMs: result.durationMs || 0,
      succeeded: (result.results || []).filter((item) => item.status === 'completed').length,
      total: (result.results || []).length
    });
    recentRuns.splice(20);
    refreshOSDashboard();
    addTurnHeading(turnSection, result);
    const successful = result.results.filter((item) => item.status === 'completed' && item.answer);
    history.push({ role: 'user', content: prompt });
    if (successful.length) {
      const sharedContext = successful.map((item) => `${item.provider}: ${item.answer}`).join('\n\n');
      history.push({ role: 'assistant', content: sharedContext.slice(0, 18000) });
    }
  } catch (error) {
    recentRuns.unshift({ at: new Date(), mode: elements.mode.value, intent: 'connection error', durationMs: 0, succeeded: 0, total: 1 });
    recentRuns.splice(20);
    refreshOSDashboard();
    loading.remove();
    addTurnHeading(turnSection, { results: [{ provider: 'Heartcore', model: 'Connection', status: 'failed', error: `Could not reach the local Heartcore service. ${error.message}`, durationMs: 0 }] });
    setServiceState(false, 'Heartcore offline');
  } finally {
    busy = false;
    setLayersWorking(false);
    document.querySelectorAll('.model-toggle').forEach((button) => { button.disabled = false; });
    updateSendAvailability();
    elements.prompt.focus();
    scrollToBottom();
    refreshScrollTriggers();
  }
}

function resizePrompt() {
  elements.prompt.style.height = 'auto';
  elements.prompt.style.height = `${Math.min(elements.prompt.scrollHeight, 180)}px`;
}

function saveOSPreferences() {
  try { localStorage.setItem('heartcore-os-preferences', JSON.stringify(osPreferences)); } catch { /* Storage can be disabled by the browser. */ }
  applyOSPreferences();
}

function applyOSPreferences() {
  document.body.classList.toggle('theme-light', osPreferences.theme === 'light');
  if (elements.mode && [...elements.mode.options].some((option) => option.value === osPreferences.defaultMode)) {
    elements.mode.value = osPreferences.defaultMode;
  }
  document.querySelectorAll('[data-setting-toggle="dark"]').forEach((button) => button.classList.toggle('active', osPreferences.theme === 'dark'));
  document.querySelectorAll('[data-setting-toggle="motion"]').forEach((button) => button.classList.toggle('active', osPreferences.reduceMotion));
  document.querySelectorAll('[data-setting-toggle="notifications"]').forEach((button) => button.classList.toggle('active', osPreferences.notifications));
}

function refreshOSDashboard() {
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const greetingNode = document.querySelector('#homeGreeting');
  const dateNode = document.querySelector('#homeDate');
  if (greetingNode) greetingNode.textContent = greeting;
  if (dateNode) dateNode.textContent = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(now);
  const ready = providers.filter(providerReady).length;
  const total = providers.length;
  const countNode = document.querySelector('#homeModelCount');
  const detailNode = document.querySelector('#homeModelDetail');
  const progress = document.querySelector('#homeModelProgress');
  if (countNode) countNode.textContent = String(ready);
  if (detailNode) detailNode.textContent = `${total} configured · ${Math.max(0, total - ready)} need attention`;
  if (progress) progress.style.width = `${total ? ready / total * 100 : 0}%`;
  const status = document.querySelector('#serviceStatus')?.textContent || 'Checking Heartcore';
  const online = status.toLowerCase().includes('online');
  const coreStatus = document.querySelector('#homeCoreStatus');
  const coreDetail = document.querySelector('#homeCoreDetail');
  if (coreStatus) coreStatus.textContent = status;
  if (coreDetail) coreDetail.textContent = online
    ? `${ready} model${ready === 1 ? '' : 's'} ready · local service connected`
    : 'Start the local Heartcore service to use AI apps';
  const statusLabel = document.querySelector('#osStatusLabel');
  if (statusLabel) statusLabel.textContent = online ? 'HEARTCORE · ONLINE' : 'HEARTCORE · OFFLINE';
  const network = document.querySelector('#networkState');
  if (network) network.textContent = `Browser internet: ${navigator.onLine ? 'connected' : 'offline'} · Heartcore: ${online ? 'online' : 'offline'}`;
  if (activeSystemApp === 'models') renderModelsApp();
  if (activeSystemApp === 'analytics') renderAnalyticsApp();
  updateNotificationPanel();
}

function closeOSOverlays() {
  document.querySelectorAll('.os-overlay').forEach((overlay) => { overlay.hidden = true; });
}

function openSystemApp(name) {
  closeOSOverlays();
  activeSystemApp = name;
  document.querySelector('#homeScreen').hidden = true;
  document.querySelector('#chatAppShell').hidden = name !== 'chat';
  const panel = document.querySelector('#osAppPanel');
  panel.hidden = !['settings', 'models', 'analytics'].includes(name);
  if (name === 'settings') renderSettingsApp(settingsSection);
  if (name === 'models') renderModelsApp();
  if (name === 'analytics') renderAnalyticsApp();
  if (name === 'chat') {
    document.querySelector('#promptInput').focus();
    requestAnimationFrame(() => window.ScrollTrigger?.refresh());
  }
  window.scrollTo({ top: 0, behavior: motionReduced() ? 'instant' : 'smooth' });
}

function goHome() {
  if (busy) return;
  activeSystemApp = 'home';
  closeOSOverlays();
  document.querySelector('#chatAppShell').hidden = true;
  document.querySelector('#osAppPanel').hidden = true;
  document.querySelector('#homeScreen').hidden = false;
  refreshOSDashboard();
}

function systemAppHeader(title, subtitle) {
  return `<header class="system-app-header"><button class="system-app-back" data-home aria-label="Back to home">‹</button><div><h1>${title}</h1><p>${subtitle}</p></div></header>`;
}

const settingSections = [
  ['general', 'General'], ['appearance', 'Appearance'], ['ai', 'AI & models'],
  ['privacy', 'Privacy'], ['system', 'About system']
];

function settingsSectionContent(section) {
  if (section === 'appearance') return `<h2>Appearance & accessibility</h2><p>Choose how the Heartcore interface looks and moves.</p><div class="settings-list">
    <label class="setting-row"><span><b>Color theme</b><small>Applies to the Heartcore interface</small></span><select id="themeSelect"><option value="dark">Dark</option><option value="light">Light</option></select></label>
    <label class="setting-row"><span><b>Reduce motion</b><small>Limit scroll and interface animations</small></span><span class="setting-switch"><input type="checkbox" id="motionToggle"><i></i></span></label>
    <div class="setting-row"><span><b>System motion preference</b><small>${window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'Your device requests reduced motion' : 'No reduced motion preference detected'}</small></span></div>
  </div>`;
  if (section === 'ai') return `<h2>AI & model routing</h2><p>Set the default conversation mode and inspect this device’s connected model providers.</p><div class="settings-list">
    <label class="setting-row"><span><b>Default chat mode</b><small>Used when Heartcore opens a conversation</small></span><select id="defaultModeSelect"><option value="general">Balanced chat</option><option value="ml-dl">AI · ML · deep learning</option><option value="agentic">Agentic plan</option><option value="explainable">Explainable</option></select></label>
    <div class="setting-row"><span><b>Parallel provider calls</b><small>Selected models run concurrently when you send a prompt</small></span><span>♡</span></div>
    <div class="setting-row"><span><b>Ready providers</b><small id="settingsReadyCount">Loading</small></span><button class="settings-action" data-open-app="models">Manage</button></div>
  </div>`;
  if (section === 'privacy') return `<h2>Privacy & data</h2><p>Heartcore runs as a local web app. Requests go only to the model providers you select.</p><div class="settings-list">
    <div class="setting-row"><span><b>Conversation storage</b><small>Current chats stay in this browser tab and are not saved by Heartcore.</small></span><span>SESSION</span></div>
    <div class="setting-row"><span><b>Provider credentials</b><small>API keys are read from server environment variables.</small></span><span>LOCAL</span></div>
    <label class="setting-row"><span><b>Heartcore alert center</b><small>Show local service and model status notices</small></span><span class="setting-switch"><input type="checkbox" id="notificationsToggle"><i></i></span></label>
    <div class="setting-row"><span><b>Browser notifications</b><small>${'Notification' in window ? `Permission: ${Notification.permission}` : 'This browser does not support web notifications'}</small></span><button class="settings-action" id="browserNotificationPermission">Request permission</button></div>
  </div>`;
  if (section === 'system') return `<h2>About Heartcore OS</h2><p>Heartcore’s operating environment and AI orchestration service.</p><div class="settings-list">
    <div class="setting-row"><span><b>System shell</b><small>Heartcore OS · browser shell prototype</small></span><span>v0.2</span></div>
    <div class="setting-row"><span><b>Core service</b><small>Loopback .NET service at 127.0.0.1:5180</small></span><span id="settingsCoreStatus">Checking</span></div>
    <div class="setting-row"><span><b>Runtime</b><small>Browser interface + .NET 11 orchestration API</small></span></div>
    <div class="setting-row"><span><b>Device controls</b><small>Hardware radios, battery, calls, and firmware require a native Android build.</small></span></div>
    <div class="setting-row"><span><b>Refresh services</b><small>Recheck local Heartcore and model providers.</small></span><button class="settings-action" id="settingsRefresh">Refresh</button></div>
  </div>`;
  return `<h2>General</h2><p>Manage the Heartcore workspace and system-level defaults.</p><div class="settings-list">
    <label class="setting-row"><span><b>Default chat mode</b><small>Applied when the chat app opens</small></span><select id="defaultModeSelect"><option value="general">Balanced chat</option><option value="ml-dl">AI · ML · deep learning</option><option value="agentic">Agentic plan</option><option value="explainable">Explainable</option></select></label>
    <label class="setting-row"><span><b>Heartcore notifications</b><small>Show provider and local service alerts</small></span><span class="setting-switch"><input type="checkbox" id="notificationsToggle"><i></i></span></label>
    <div class="setting-row"><span><b>Connected AI providers</b><small id="settingsReadyCount">Loading</small></span><button class="settings-action" data-open-app="models">Manage models</button></div>
    <div class="setting-row"><span><b>Appearance and motion</b><small>Theme and accessibility preferences</small></span><button class="settings-action" data-setting-section="appearance">Open</button></div>
  </div>`;
}

function renderSettingsApp(section = 'general') {
  settingsSection = section;
  const panel = document.querySelector('#osAppPanel');
  panel.innerHTML = `${systemAppHeader('Settings', 'Personalize Heartcore and manage its AI services')}<div class="system-app-content settings-layout"><nav class="settings-nav" aria-label="Settings categories">${settingSections.map(([id, label]) => `<button data-setting-section="${id}" class="${section === id ? 'active' : ''}">${label}</button>`).join('')}</nav><section class="settings-content">${settingsSectionContent(section)}</section></div>`;
  panel.querySelector('[data-home]')?.addEventListener('click', goHome);
  panel.querySelectorAll('[data-setting-section]').forEach((button) => button.addEventListener('click', () => renderSettingsApp(button.dataset.settingSection)));
  panel.querySelectorAll('[data-open-app]').forEach((button) => button.addEventListener('click', () => openSystemApp(button.dataset.openApp)));
  const themeSelect = panel.querySelector('#themeSelect');
  if (themeSelect) { themeSelect.value = osPreferences.theme; themeSelect.addEventListener('change', () => { osPreferences.theme = themeSelect.value; saveOSPreferences(); }); }
  const motionToggle = panel.querySelector('#motionToggle');
  if (motionToggle) motionToggle.checked = osPreferences.reduceMotion;
  motionToggle?.addEventListener('change', () => { osPreferences.reduceMotion = motionToggle.checked; saveOSPreferences(); if (window.ScrollTrigger) window.ScrollTrigger.getAll().forEach((trigger) => motionReduced() ? trigger.disable(true) : trigger.enable()); });
  const notificationsToggle = panel.querySelector('#notificationsToggle');
  if (notificationsToggle) notificationsToggle.checked = osPreferences.notifications;
  notificationsToggle?.addEventListener('change', () => { osPreferences.notifications = notificationsToggle.checked; saveOSPreferences(); });
  const modeSelect = panel.querySelector('#defaultModeSelect');
  if (modeSelect) { modeSelect.value = osPreferences.defaultMode; modeSelect.addEventListener('change', () => { osPreferences.defaultMode = modeSelect.value; saveOSPreferences(); }); }
  const readyLabel = panel.querySelector('#settingsReadyCount');
  if (readyLabel) readyLabel.textContent = `${providers.filter(providerReady).length} ready · ${providers.length} configured`;
  const statusLabel = panel.querySelector('#settingsCoreStatus');
  if (statusLabel) statusLabel.textContent = document.querySelector('#serviceStatus')?.textContent || 'Unknown';
  panel.querySelector('#settingsRefresh')?.addEventListener('click', refreshConnection);
  panel.querySelector('#browserNotificationPermission')?.addEventListener('click', async (event) => {
    if (!('Notification' in window)) return;
    const permission = await Notification.requestPermission();
    event.currentTarget.textContent = permission === 'granted' ? 'Allowed' : permission;
    renderSettingsApp('privacy');
  });
}

function renderModelsApp() {
  const panel = document.querySelector('#osAppPanel');
  if (activeSystemApp !== 'models') return;
  panel.innerHTML = `${systemAppHeader('Model center', 'Connected providers and runtime readiness')}<div class="system-app-content"><div class="system-grid"><article class="system-card"><h2>Heartcore routing</h2><strong>${providers.filter(providerReady).length} / ${providers.length}</strong><span class="system-card-meta">providers ready</span><p>Heartcore sends each prompt to the models selected in the chat app. Selected providers execute concurrently.</p><button class="settings-action" data-open-chat>Open AI chat</button></article><article class="system-card"><h2>Local service</h2><strong>${document.querySelector('#serviceStatus')?.textContent.includes('online') ? 'Online' : 'Offline'}</strong><span class="system-card-meta">127.0.0.1:5180</span><p>Cloud provider keys are kept in the local service environment. Ollama must be running with its configured model.</p><button class="settings-action" data-refresh-models>Refresh providers</button></article></div><div class="provider-list" id="systemProviderList"></div></div>`;
  panel.querySelector('[data-home]')?.addEventListener('click', goHome);
  panel.querySelector('[data-open-chat]')?.addEventListener('click', () => openSystemApp('chat'));
  panel.querySelector('[data-refresh-models]')?.addEventListener('click', refreshConnection);
  const list = panel.querySelector('#systemProviderList');
  if (!providers.length) list.innerHTML = '<div class="provider-list-empty">No providers are configured. Add a local Ollama model or provider API settings to the .NET service.</div>';
  else providers.forEach((provider) => list.append(makeRailModel(provider)));
}

function renderAnalyticsApp() {
  const panel = document.querySelector('#osAppPanel');
  if (activeSystemApp !== 'analytics') return;
  const total = recentRuns.length;
  const succeeded = recentRuns.reduce((sum, run) => sum + run.succeeded, 0);
  const average = total ? Math.round(recentRuns.reduce((sum, run) => sum + run.durationMs, 0) / total) : 0;
  panel.innerHTML = `${systemAppHeader('Analytics', 'Transparent metrics from this browser session')}<div class="system-app-content"><div class="analytics-summary"><div class="analytics-kpi"><small>CHAT RUNS</small><strong>${total}</strong></div><div class="analytics-kpi"><small>MODEL RESPONSES</small><strong>${succeeded}</strong></div><div class="analytics-kpi"><small>AVG LATENCY</small><strong>${average ? `${average} ms` : '—'}</strong></div></div><article class="system-card"><h2>Recent model latency</h2><div class="analytics-bars" id="analyticsBars"></div><p class="analytics-note">Only runs from this tab are shown. These are provider round-trip times, not model training metrics. Heartcore does not persist this analytics history.</p></article><div class="provider-list" id="analyticsRunList"></div></div>`;
  panel.querySelector('[data-home]')?.addEventListener('click', goHome);
  const bars = panel.querySelector('#analyticsBars');
  const recent = recentRuns.slice(0, 12).reverse();
  if (!recent.length) bars.innerHTML = '<span class="analytics-note">Send a chat message to collect session metrics.</span>';
  else recent.forEach((run) => { const bar = document.createElement('i'); bar.title = `${run.durationMs} ms · ${run.intent}`; bar.style.height = `${Math.max(8, Math.min(100, run.durationMs / Math.max(...recent.map((item) => item.durationMs), 1) * 100))}%`; bars.append(bar); });
  const runList = panel.querySelector('#analyticsRunList');
  if (recentRuns.length) recentRuns.slice(0, 10).forEach((run) => {
    const row = document.createElement('article'); row.className = 'system-card'; row.style.display = 'flex'; row.style.justifyContent = 'space-between'; row.style.alignItems = 'center';
    const detail = document.createElement('div'); const title = document.createElement('h2'); title.textContent = `${run.intent} · ${run.mode}`; const date = document.createElement('p'); date.textContent = `${run.at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · ${run.succeeded}/${run.total} model responses`;
    const latency = document.createElement('b'); latency.textContent = `${run.durationMs} ms`; detail.append(title, date); row.append(detail, latency); runList.append(row);
  });
}

function updateNotificationPanel() {
  const list = document.querySelector('#notificationList');
  if (!list) return;
  const online = (document.querySelector('#serviceStatus')?.textContent || '').toLowerCase().includes('online');
  const items = [
    ['Heartcore service', online ? 'Local AI orchestration is running.' : 'Local service is offline. Start Heartcore to send prompts.'],
    ['Model network', `${providers.filter(providerReady).length} of ${providers.length} configured providers are ready.`],
    ['Privacy', 'Conversation and analytics data stay in this browser tab. Selected model providers receive prompts.']
  ];
  list.replaceChildren();
  if (!osPreferences.notifications) { list.innerHTML = '<div class="notification-item"><b>Notifications paused</b><p>Enable Heartcore alert center in Settings to see local service notices.</p></div>'; return; }
  items.forEach(([title, message]) => { const item = document.createElement('article'); item.className = 'notification-item'; const heading = document.createElement('b'); heading.textContent = title; const body = document.createElement('p'); body.textContent = message; item.append(heading, body); list.append(item); });
}

function toggleQuickTile(name) {
  if (name === 'dark') osPreferences.theme = osPreferences.theme === 'dark' ? 'light' : 'dark';
  if (name === 'motion') osPreferences.reduceMotion = !osPreferences.reduceMotion;
  if (name === 'notifications') osPreferences.notifications = !osPreferences.notifications;
  saveOSPreferences();
  if (name === 'motion' && window.ScrollTrigger) window.ScrollTrigger.getAll().forEach((trigger) => motionReduced() ? trigger.disable(true) : trigger.enable());
  if (activeSystemApp === 'settings') renderSettingsApp(settingsSection);
  refreshOSDashboard();
}

function initializeOSShell() {
  applyOSPreferences();
  refreshOSDashboard();
  document.querySelectorAll('[data-open-app]').forEach((button) => button.addEventListener('click', () => openSystemApp(button.dataset.openApp)));
  document.querySelectorAll('[data-home]').forEach((button) => button.addEventListener('click', goHome));
  document.querySelector('#openAppDrawer').addEventListener('click', () => { closeOSOverlays(); document.querySelector('#appDrawer').hidden = false; });
  document.querySelector('#dockDrawer').addEventListener('click', () => { closeOSOverlays(); document.querySelector('#appDrawer').hidden = false; });
  document.querySelector('#quickSettingsToggle').addEventListener('click', () => { closeOSOverlays(); document.querySelector('#quickPanel').hidden = false; });
  document.querySelector('#osClock').addEventListener('click', () => { closeOSOverlays(); updateNotificationPanel(); document.querySelector('#notificationPanel').hidden = false; });
  document.querySelectorAll('[data-close-overlay]').forEach((button) => button.addEventListener('click', closeOSOverlays));
  document.querySelectorAll('[data-setting-toggle]').forEach((button) => button.addEventListener('click', () => toggleQuickTile(button.dataset.settingToggle)));
  document.querySelector('#clearNotifications').addEventListener('click', () => { document.querySelector('#notificationList').innerHTML = '<div class="notification-item"><b>You’re all caught up</b><p>There are no new Heartcore alerts.</p></div>'; });
  window.addEventListener('online', refreshOSDashboard);
  window.addEventListener('offline', refreshOSDashboard);
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      const overlayOpen = [...document.querySelectorAll('.os-overlay')].some((overlay) => !overlay.hidden);
      if (overlayOpen) closeOSOverlays(); else if (activeSystemApp !== 'home') goHome();
    }
  });
  const clock = document.querySelector('#osClock');
  if (clock) clock.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  window.setInterval(() => { const currentClock = document.querySelector('#osClock'); if (currentClock) currentClock.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }, 15000);
}

elements.form.addEventListener('submit', (event) => {
  event.preventDefault();
  sendMessage(elements.prompt.value);
});
elements.prompt.addEventListener('input', () => {
  resizePrompt();
  updateSendAvailability();
});
elements.prompt.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    if (!elements.send.disabled) elements.form.requestSubmit();
  }
});
document.querySelectorAll('.suggestion').forEach((button) => {
  button.addEventListener('click', () => {
    elements.prompt.value = button.dataset.prompt;
    updateSendAvailability();
    elements.prompt.focus();
  });
});
elements.selectAll.addEventListener('click', () => {
  selectedProviders = new Set(providers.filter(providerReady).map((provider) => provider.name));
  document.querySelectorAll('.model-toggle').forEach((button) => {
    const selected = selectedProviders.has(button.dataset.providerName);
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  elements.selectAll.hidden = true;
  updateSendAvailability();
});
document.querySelector('#refreshStatus').addEventListener('click', refreshConnection);
document.querySelector('#newChat').addEventListener('click', () => {
  if (busy) return;
  clearMessageScrollTriggers();
  history.length = 0;
  elements.messages.replaceChildren();
  elements.welcome.hidden = false;
  elements.recent.replaceChildren();
  const item = document.createElement('button');
  item.className = 'recent-item selected';
  item.innerHTML = '<span>◌</span> New conversation';
  elements.recent.append(item);
  elements.prompt.value = '';
  refreshScrollTriggers();
  updateSendAvailability();
  elements.prompt.focus();
});
document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    document.querySelector('#newChat').click();
  }
});

initializeOSShell();
setupScrollInteractions();
refreshConnection();
