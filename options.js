const form = document.getElementById("settings-form");
const statusEl = document.getElementById("status");
const docButton = document.getElementById("open-doc");
const workbenchButton = document.getElementById("open-workbench");
const lingkeLoginButton = document.getElementById("open-lingke-login");
const lingkeRechargeButton = document.getElementById("open-lingke-recharge");
const lingkeApiDocButton = document.getElementById("open-lingke-api-doc");
const apiProfileModeField = document.querySelector('[name="apiProfileMode"]');
const imageApiProfileModeField = document.querySelector('[name="imageApiProfileMode"]');
const promptProviderField = document.querySelector('[name="promptProvider"]');
const imageProviderField = document.querySelector('[name="imageProvider"]');
const imageGenerationEnabledField = document.querySelector('[name="imageGenerationEnabled"]');
const lingkeImageVersionField = document.querySelector('[name="lingkeImageVersion"]');
const imageFailureRetryPromptEnabledField = document.querySelector('[name="imageFailureRetryPromptEnabled"]');
const imageFailureAutoRetryEnabledField = document.querySelector('[name="imageFailureAutoRetryEnabled"]');
const imageSettingsGroup = document.getElementById("image-settings-group");
const lingkeImageVersionGroup = document.getElementById("lingke-image-version-field");
const apiProfileModeHelp = document.getElementById("api-profile-mode-help");
const imageApiProfileModeHelp = document.getElementById("image-api-profile-mode-help");
const promptCustomApiFields = [
  "prompt-provider-field",
  "prompt-base-url-field",
  "prompt-model-field"
].map((id) => document.getElementById(id)).filter(Boolean);
const imageCustomApiFields = [
  "image-provider-field",
  "image-base-url-field",
  "image-model-field"
].map((id) => document.getElementById(id)).filter(Boolean);
const promptModelHelp = document.getElementById("prompt-model-help");
const imageModelHelp = document.getElementById("image-model-help");
const promptBaseUrlHelp = document.getElementById("prompt-base-url-help");
const imageBaseUrlHelp = document.getElementById("image-base-url-help");
const promptModelCombobox = document.getElementById("prompt-model-combobox");
const promptModelToggle = document.getElementById("prompt-model-toggle");
const promptModelOptions = document.getElementById("prompt-model-options");
const promptModelInput = document.querySelector('[name="promptModel"]');
const imageModelCombobox = document.getElementById("image-model-combobox");
const imageModelToggle = document.getElementById("image-model-toggle");
const imageModelOptions = document.getElementById("image-model-options");
const imageModelInput = document.querySelector('[name="imageModel"]');

const PROVIDER_DOCS = {
  lingke: "https://gqy.lk888.ai/apidoc",
  gemini: "https://ai.google.dev/gemini-api/docs/image-generation",
  "openai-compatible": "https://developers.openai.com/api/docs"
};
const LINGKE_SITE_URL = "https://gqy.lk888.ai/";
const LINGKE_RECHARGE_URL = "https://gqy.lk888.ai/home?menu=tupian&imageLensAction=recharge";
const LINGKE_IMAGE_MODELS = {
  economical: "gpt-image-2",
  official: "gpt-image-2-guan"
};
const LINGKE_PROMPT_MODEL = "gpt-5.4";
const GPT_VISION_PROMPT_MODEL_PRESETS = [
  { value: "gpt-5.4", label: "GPT-5.4（默认，多模态）" },
  { value: "gpt-5.5", label: "GPT-5.5（多模态）" },
  { value: "gpt-5.5-xhigh", label: "GPT-5.5 深度推理（多模态）" },
  { value: "gpt-5.5-high", label: "GPT-5.5 高推理（多模态）" },
  { value: "gpt-5.5-medium", label: "GPT-5.5 中推理（多模态）" },
  { value: "gpt-5.5-low", label: "GPT-5.5 低推理（多模态）" },
  { value: "gpt-5.4-xhigh", label: "GPT-5.4 深度推理（多模态）" },
  { value: "gpt-5.4-mini", label: "GPT-5.4 mini（多模态）" },
  { value: "gpt-5.4-nano", label: "GPT-5.4 nano（多模态）" },
  { value: "gpt-5.3-chat-latest", label: "GPT-5.3 对话（多模态）" },
  { value: "gpt-5.2-chat-latest", label: "GPT-5.2 对话（多模态）" }
];
const GEMINI_VISION_PROMPT_MODEL_PRESETS = [
  { value: "gemini-3.1-pro-preview", label: "Gemini 3.1 Pro（多模态）" },
  { value: "gemini-3.5-flash", label: "Gemini 3.5 flash（多模态）" },
  { value: "gemini-3-pro-preview", label: "Gemini 3 Pro（多模态）" },
  { value: "gemini-3-flash-preview", label: "Gemini 3 flash（多模态）" }
];
const PROMPT_MODEL_PRESETS = {
  lingke: [
    ...GPT_VISION_PROMPT_MODEL_PRESETS,
    ...GEMINI_VISION_PROMPT_MODEL_PRESETS
  ],
  gemini: GEMINI_VISION_PROMPT_MODEL_PRESETS,
  "openai-compatible": GPT_VISION_PROMPT_MODEL_PRESETS
};
const IMAGE_MODEL_PRESETS = [
  { value: "gpt-image-2", label: "GPT Image 2（文生图 / 图生图）" },
  { value: "gpt-image-2-guan", label: "GPT Image 2 官转（文生图）" },
  { value: "mj_imagine", label: "Midjourney（文生图 / 图生图）" },
  { value: "gemini-3-pro-image-preview", label: "Nano Banana Pro（文生图 / 图生图）" },
  { value: "gemini-3.1-flash-image-preview", label: "Nano Banana 2（文生图 / 图生图）" },
  { value: "doubao-seeddream-5-0-260128", label: "即梦 5.0（文生图 / 图生图）" },
  { value: "vidu-image-2", label: "VIDU Image 2（文生图 / 多图参考）" },
  { value: "doubao-seeddream-4-5-251128", label: "即梦 4.5（文生图 / 图生图）" },
  { value: "wan2.7-image", label: "万相 2.7 图像（文生图 / 图生图）" },
  { value: "kling-v3-omni", label: "可灵-V3-Omni（文生图 / 图生图）" },
  { value: "grok-4.2-image", label: "grok-4.2-image（文生图 / 图生图）" },
  { value: "qwen-image", label: "千问-image-max（文生图 / 图像编辑）" },
  { value: "grok-4.1-image", label: "grok-4.1-image（文生图 / 图生图）" },
  { value: "kling-v3", label: "可灵-V3（文生图 / 图生图）" },
  { value: "wan2.6-image", label: "万相 2.6 图像（文生图 / 图生图）" },
  { value: "kling-image-o1", label: "可灵 o1（文生图 / 图生图）" }
];

let currentSettings = null;
let promptProfileDrafts = {};
let imageProfileDrafts = {};
let customSelectControls = [];
let promptModelSearchActive = false;

init();

async function init() {
  initCustomSelects();

  if (!hasExtensionRuntime()) {
    setStandaloneMode();
    return;
  }

  try {
    const settings = await sendMessage({ type: "get-settings" });
    currentSettings = settings;
    promptProfileDrafts = cloneProfiles(settings.promptProviderProfiles);
    imageProfileDrafts = cloneProfiles(settings.imageProviderProfiles);
    hydrateForm(settings);
    statusEl.textContent = "设置已载入。";
  } catch (error) {
    statusEl.textContent = error.message || "读取设置失败。";
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!hasExtensionRuntime()) {
    statusEl.textContent = "请从 Chrome 扩展的设置页打开，不要直接打开本地 options.html 文件。";
    return;
  }

  updatePromptDraftFromForm();
  updateImageDraftFromForm();

  const payload = {
    apiProfileMode: apiProfileModeField?.value || "default",
    imageApiProfileMode: imageApiProfileModeField?.value || apiProfileModeField?.value || "default",
    promptProvider: promptProviderField?.value || "lingke",
    imageProvider: imageProviderField?.value || "lingke",
    apiMode: "direct",
    promptApiKey: getField("promptApiKey")?.value || "",
    promptModel: getField("promptModel")?.value || "",
    promptBaseUrl: getField("promptBaseUrl")?.value || "",
    autoAnalyze: getField("autoAnalyze")?.checked || false,
    imageGenerationEnabled: getField("imageGenerationEnabled")?.checked || false,
    imageApiKey: getField("imageApiKey")?.value || "",
    imageModel: getField("imageModel")?.value || "",
    imageBaseUrl: getField("imageBaseUrl")?.value || "",
    lingkeImageVersion: lingkeImageVersionField?.value || "economical",
    imageFailureRetryPromptEnabled: imageFailureRetryPromptEnabledField?.checked || false,
    imageFailureAutoRetryEnabled: imageFailureAutoRetryEnabledField?.checked || false,
    customProxyUrl: "",
    customProxyToken: ""
  };

  try {
    statusEl.textContent = "保存中...";
    const saved = await sendMessage({ type: "save-settings", payload });
    currentSettings = saved;
    promptProfileDrafts = cloneProfiles(saved.promptProviderProfiles);
    imageProfileDrafts = cloneProfiles(saved.imageProviderProfiles);
    hydrateForm(saved);
    statusEl.textContent = "设置已保存。";
  } catch (error) {
    statusEl.textContent = error.message || "保存失败。";
  }
});

imageGenerationEnabledField?.addEventListener("change", syncImageSettingsVisibility);
apiProfileModeField?.addEventListener("change", handleApiProfileModeChange);
imageApiProfileModeField?.addEventListener("change", handleImageApiProfileModeChange);
promptProviderField?.addEventListener("change", handlePromptProviderChange);
imageProviderField?.addEventListener("change", handleImageProviderChange);
lingkeImageVersionField?.addEventListener("change", handleLingkeImageVersionChange);
promptModelInput?.addEventListener("focus", () => {
  promptModelSearchActive = false;
  openPromptModelMenu({ filter: false });
});
promptModelInput?.addEventListener("input", () => {
  promptModelSearchActive = false;
  openPromptModelMenu({ filter: false });
});
promptModelInput?.addEventListener("keydown", handlePromptModelKeydown);
promptModelToggle?.addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  promptModelSearchActive = false;
  togglePromptModelMenu();
});
promptModelOptions?.addEventListener("click", (event) => {
  const option = event.target.closest("[data-model]");
  if (!option) return;
  choosePromptModel(option.dataset.model);
});
imageModelInput?.addEventListener("focus", () => {
  openImageModelMenu();
});
imageModelInput?.addEventListener("input", () => {
  openImageModelMenu();
});
imageModelInput?.addEventListener("keydown", handleImageModelKeydown);
imageModelToggle?.addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  toggleImageModelMenu();
});
imageModelOptions?.addEventListener("click", (event) => {
  const option = event.target.closest("[data-model]");
  if (!option) return;
  chooseImageModel(option.dataset.model);
});
document.addEventListener("click", (event) => {
  if (event.target instanceof Element && !event.target.closest("#prompt-model-combobox")) {
    closePromptModelMenu();
  }
  if (event.target instanceof Element && !event.target.closest("#image-model-combobox")) {
    closeImageModelMenu();
  }
});

docButton.addEventListener("click", () => {
  const provider = promptProviderField?.value || "lingke";
  const url = PROVIDER_DOCS[provider] || PROVIDER_DOCS.lingke;
  if (chrome?.tabs?.create) {
    chrome.tabs.create({ url });
    return;
  }
  window.open(url, "_blank", "noopener");
});

workbenchButton?.addEventListener("click", () => {
  sendMessage({ type: "open-workbench" }).catch((error) => {
    statusEl.textContent = error.message || "打开工作台失败。";
  });
});

lingkeLoginButton?.addEventListener("click", () => openExternalUrl(LINGKE_SITE_URL));
lingkeRechargeButton?.addEventListener("click", () => openExternalUrl(LINGKE_RECHARGE_URL));
lingkeApiDocButton?.addEventListener("click", () => openExternalUrl(PROVIDER_DOCS.lingke));

function openExternalUrl(url) {
  if (chrome?.tabs?.create) {
    chrome.tabs.create({ url });
    return;
  }
  window.open(url, "_blank", "noopener");
}

function hydrateForm(settings) {
  if (apiProfileModeField) {
    apiProfileModeField.value = normalizeApiProfileMode(settings.apiProfileMode);
  }
  if (imageApiProfileModeField) {
    imageApiProfileModeField.value = normalizeApiProfileMode(settings.imageApiProfileMode || settings.apiProfileMode);
  }
  if (promptProviderField) {
    promptProviderField.value = settings.promptProvider || "lingke";
  }
  if (imageProviderField) {
    imageProviderField.value = settings.imageProvider || "lingke";
  }
  if (lingkeImageVersionField) {
    lingkeImageVersionField.value = normalizeLingkeImageVersion(settings.lingkeImageVersion);
  }
  setCheckboxValue("imageFailureRetryPromptEnabled", settings.imageFailureRetryPromptEnabled ?? true);
  setCheckboxValue("imageFailureAutoRetryEnabled", settings.imageFailureAutoRetryEnabled);

  hydratePromptFields(
    settings.promptProvider || "lingke",
    settings.promptProviderProfiles?.[settings.promptProvider || "lingke"] || {
      apiKey: settings.promptApiKey,
      model: settings.promptModel,
      baseUrl: settings.promptBaseUrl,
      autoAnalyze: settings.autoAnalyze
    }
  );
  hydrateImageFields(
    settings.imageProvider || "lingke",
    settings.imageProviderProfiles?.[settings.imageProvider || "lingke"] || {
      apiKey: settings.imageApiKey,
      model: settings.imageModel,
      baseUrl: settings.imageBaseUrl,
      imageGenerationEnabled: settings.imageGenerationEnabled
    }
  );
  syncApiProfileModeUI();
  syncImageApiProfileModeUI();
  syncAllCustomSelects();
}

function handleApiProfileModeChange() {
  const mode = normalizeApiProfileMode(apiProfileModeField?.value);
  currentSettings = {
    ...(currentSettings || {}),
    apiProfileMode: mode
  };

  if (mode === "default") {
    if (promptProviderField) promptProviderField.value = "lingke";
    setFieldValue("promptBaseUrl", "https://api.lk888.ai/v1");
    setFieldValue("promptModel", LINGKE_PROMPT_MODEL);
  }

  syncApiProfileModeUI();
  syncPromptProviderUI(promptProviderField?.value || "lingke");
  syncImageApiProfileModeUI();
  syncAllCustomSelects();
}

function handleImageApiProfileModeChange() {
  const mode = normalizeApiProfileMode(imageApiProfileModeField?.value);
  currentSettings = {
    ...(currentSettings || {}),
    imageApiProfileMode: mode
  };

  if (mode === "default") {
    if (imageProviderField) imageProviderField.value = "lingke";
    setFieldValue("imageBaseUrl", "https://api.lingkeai.ai");
    setFieldValue("imageModel", getLingkeImageModel(lingkeImageVersionField?.value));
  }

  syncImageApiProfileModeUI();
  syncImageProviderUI(imageProviderField?.value || "lingke");
  syncAllCustomSelects();
}

function handlePromptProviderChange() {
  const previousProvider = currentSettings?.promptProvider || "lingke";
  updatePromptDraftFromForm(previousProvider);
  const provider = promptProviderField?.value || "lingke";
  currentSettings = {
    ...(currentSettings || {}),
    promptProvider: provider
  };
  hydratePromptFields(provider, promptProfileDrafts[provider] || {});
  syncAllCustomSelects();
}

function handleImageProviderChange() {
  const previousProvider = currentSettings?.imageProvider || "lingke";
  updateImageDraftFromForm(previousProvider);
  const provider = imageProviderField?.value || "lingke";
  currentSettings = {
    ...(currentSettings || {}),
    imageProvider: provider
  };
  hydrateImageFields(provider, imageProfileDrafts[provider] || {});
  syncAllCustomSelects();
}

function handleLingkeImageVersionChange() {
  const version = normalizeLingkeImageVersion(lingkeImageVersionField?.value);
  const modelField = getField("imageModel");

  if (modelField && (!modelField.value || isKnownLingkeImageModel(modelField.value))) {
    modelField.value = getLingkeImageModel(version);
  }

  currentSettings = {
    ...(currentSettings || {}),
    lingkeImageVersion: version
  };
  updateImageDraftFromForm();
  syncImageProviderUI(imageProviderField?.value || "lingke");
  syncAllCustomSelects();
}

function hydratePromptFields(provider, source) {
  const merged = normalizePromptProfile(provider, source);

  setFieldValue("promptApiKey", merged.apiKey);
  setFieldValue("promptModel", merged.model);
  setFieldValue("promptBaseUrl", merged.baseUrl);
  setCheckboxValue("autoAnalyze", merged.autoAnalyze);
  syncPromptProviderUI(provider);
}

function hydrateImageFields(provider, source) {
  const merged = normalizeImageProfile(provider, source);

  setCheckboxValue("imageGenerationEnabled", merged.imageGenerationEnabled);
  setFieldValue("imageApiKey", merged.apiKey);
  setFieldValue("imageModel", merged.model);
  setFieldValue("imageBaseUrl", merged.baseUrl);
  syncImageSettingsVisibility();
  syncImageProviderUI(provider);
}

function updatePromptDraftFromForm(provider = promptProviderField?.value || "lingke") {
  promptProfileDrafts[provider] = normalizePromptProfile(provider, {
    apiKey: getField("promptApiKey")?.value || "",
    model: getField("promptModel")?.value || "",
    baseUrl: getField("promptBaseUrl")?.value || "",
    autoAnalyze: getField("autoAnalyze")?.checked || false
  });
}

function updateImageDraftFromForm(provider = imageProviderField?.value || "lingke") {
  imageProfileDrafts[provider] = normalizeImageProfile(provider, {
    imageGenerationEnabled: getField("imageGenerationEnabled")?.checked || false,
    apiKey: getField("imageApiKey")?.value || "",
    model: getField("imageModel")?.value || "",
    baseUrl: getField("imageBaseUrl")?.value || ""
  });
}

function syncPromptProviderUI(provider) {
  const isXingJu = provider === "lingke";
  const isOpenAICompatible = provider === "openai-compatible";
  const promptModelField = getField("promptModel");
  const promptBaseUrlField = getField("promptBaseUrl");
  const defaultModel = getPromptModelDefault(provider);

  updatePromptModelPresets(provider);

  if (promptModelField) {
    promptModelField.placeholder = defaultModel;
  }
  if (promptBaseUrlField) {
    promptBaseUrlField.placeholder = isXingJu
      ? "https://api.lk888.ai/v1"
      : isOpenAICompatible
        ? "https://api.openai.com/v1"
        : "https://generativelanguage.googleapis.com/v1beta";
  }
  if (promptModelHelp) {
    promptModelHelp.textContent = isXingJu
      ? `XingJu AI 默认使用 ${LINGKE_PROMPT_MODEL}，候选列表只保留可识别图片的 GPT / Gemini 多模态模型。`
      : isOpenAICompatible
        ? `OpenAI 兼容识图默认可先用 ${LINGKE_PROMPT_MODEL}，候选列表只保留可识别图片的 GPT 多模态模型。`
        : "Gemini 默认可先用 gemini-3.1-pro-preview，候选列表只保留可识别图片的 Gemini 多模态模型。";
  }
  if (promptBaseUrlHelp) {
    promptBaseUrlHelp.textContent = isXingJu
      ? "XingJu AI 默认使用 https://api.lk888.ai/v1 OpenAI 兼容接口。"
      : isOpenAICompatible
        ? "OpenAI Compatible 默认带入 https://api.openai.com/v1，也可以改成其他兼容网关。"
        : "Gemini 默认使用 Google 官方 REST 地址。";
  }
}

function updatePromptModelPresets(provider) {
  renderPromptModelOptions(provider, { filter: false });
}

function getPromptModelPresets(provider) {
  return PROMPT_MODEL_PRESETS[provider] || PROMPT_MODEL_PRESETS.lingke;
}

function renderPromptModelOptions(provider, { filter = promptModelSearchActive } = {}) {
  if (!promptModelOptions) return;

  const presets = getPromptModelPresets(provider);
  const filtered = presets;

  promptModelOptions.innerHTML = "";
  filtered.forEach((preset) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "model-combobox-option";
    item.dataset.model = preset.value;
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", promptModelInput?.value === preset.value ? "true" : "false");
    item.classList.toggle("is-selected", promptModelInput?.value === preset.value);

    const name = document.createElement("strong");
    name.textContent = preset.value;
    const label = document.createElement("span");
    label.textContent = preset.label;
    item.append(name, label);
    promptModelOptions.append(item);
  });

  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "model-combobox-empty";
    empty.textContent = "无匹配模型，可直接手动输入并保存。";
    promptModelOptions.append(empty);
  }
}

function togglePromptModelMenu() {
  if (promptModelCombobox?.classList.contains("is-open")) {
    closePromptModelMenu();
  } else {
    openPromptModelMenu({ filter: false });
  }
}

function openPromptModelMenu({ filter = false } = {}) {
  if (!promptModelCombobox || promptModelInput?.disabled) return;
  renderPromptModelOptions(promptProviderField?.value || "lingke", { filter });
  promptModelCombobox.classList.add("is-open");
  promptModelToggle?.setAttribute("aria-expanded", "true");
}

function closePromptModelMenu() {
  promptModelCombobox?.classList.remove("is-open");
  promptModelToggle?.setAttribute("aria-expanded", "false");
}

function choosePromptModel(model) {
  if (promptModelInput) {
    promptModelInput.value = model || "";
    promptModelInput.dispatchEvent(new Event("change", { bubbles: true }));
  }
  promptModelSearchActive = false;
  closePromptModelMenu();
}

function handlePromptModelKeydown(event) {
  if (event.key === "Escape") {
    closePromptModelMenu();
    return;
  }

  if (event.key === "ArrowDown") {
    event.preventDefault();
    promptModelSearchActive = false;
    openPromptModelMenu({ filter: false });
    promptModelOptions?.querySelector(".model-combobox-option")?.focus();
  }
}

function renderImageModelOptions() {
  if (!imageModelOptions) return;

  imageModelOptions.innerHTML = "";
  IMAGE_MODEL_PRESETS.forEach((preset) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "model-combobox-option";
    item.dataset.model = preset.value;
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", imageModelInput?.value === preset.value ? "true" : "false");
    item.classList.toggle("is-selected", imageModelInput?.value === preset.value);

    const name = document.createElement("strong");
    name.textContent = preset.value;
    const label = document.createElement("span");
    label.textContent = preset.label;
    item.append(name, label);
    imageModelOptions.append(item);
  });
}

function toggleImageModelMenu() {
  if (imageModelCombobox?.classList.contains("is-open")) {
    closeImageModelMenu();
  } else {
    openImageModelMenu();
  }
}

function openImageModelMenu() {
  if (!imageModelCombobox || imageModelInput?.disabled) return;
  renderImageModelOptions();
  imageModelCombobox.classList.add("is-open");
  imageModelToggle?.setAttribute("aria-expanded", "true");
}

function closeImageModelMenu() {
  imageModelCombobox?.classList.remove("is-open");
  imageModelToggle?.setAttribute("aria-expanded", "false");
}

function chooseImageModel(model) {
  if (imageModelInput) {
    imageModelInput.value = model || "";
    imageModelInput.dispatchEvent(new Event("change", { bubbles: true }));
  }
  closeImageModelMenu();
}

function handleImageModelKeydown(event) {
  if (event.key === "Escape") {
    closeImageModelMenu();
    return;
  }

  if (event.key === "ArrowDown") {
    event.preventDefault();
    openImageModelMenu();
    imageModelOptions?.querySelector(".model-combobox-option")?.focus();
  }
}

function syncApiProfileModeUI() {
  const mode = normalizeApiProfileMode(apiProfileModeField?.value);
  const isDefaultMode = mode === "default";

  promptCustomApiFields.forEach((field) => {
    field.classList.toggle("is-hidden", isDefaultMode);
  });

  if (promptProviderField) promptProviderField.disabled = isDefaultMode;

  if (isDefaultMode) {
    if (promptProviderField) promptProviderField.value = "lingke";
    setFieldValue("promptBaseUrl", "https://api.lk888.ai/v1");
    setFieldValue("promptModel", LINGKE_PROMPT_MODEL);
  }

  if (apiProfileModeHelp) {
    apiProfileModeHelp.textContent = isDefaultMode
      ? `默认接口：反推使用 ${LINGKE_PROMPT_MODEL}。`
      : "自定义 API：自行配置识图服务商、URL 和反推提示词模型。";
  }

  syncAllCustomSelects();
}

function syncImageApiProfileModeUI() {
  const mode = normalizeApiProfileMode(imageApiProfileModeField?.value);
  const isDefaultMode = mode === "default";

  imageCustomApiFields.forEach((field) => {
    field.classList.toggle("is-hidden", isDefaultMode);
  });

  if (imageProviderField) imageProviderField.disabled = isDefaultMode;

  if (isDefaultMode) {
    if (imageProviderField) imageProviderField.value = "lingke";
    setFieldValue("imageBaseUrl", "https://api.lingkeai.ai");
    if (!getField("imageModel")?.value || isKnownLingkeImageModel(getField("imageModel")?.value)) {
      setFieldValue("imageModel", getLingkeImageModel(lingkeImageVersionField?.value));
    }
  }

  if (imageApiProfileModeHelp) {
    imageApiProfileModeHelp.textContent = isDefaultMode
      ? "默认接口：使用 XingJu AI 生图，可在实惠版和官转版之间切换。"
      : "自定义 API：自行配置生图服务商、URL 和生图模型。";
  }

  syncAllCustomSelects();
}

function initCustomSelects() {
  customSelectControls = [...form.querySelectorAll("select")].map((select) => {
    select.classList.add("native-select");

    const root = document.createElement("div");
    root.className = "custom-select";

    const button = document.createElement("button");
    button.type = "button";
    button.className = "custom-select-trigger";
    button.setAttribute("aria-haspopup", "listbox");
    button.setAttribute("aria-expanded", "false");

    const value = document.createElement("span");
    value.className = "custom-select-value";
    button.append(value);

    const options = document.createElement("div");
    options.className = "custom-select-options";
    options.setAttribute("role", "listbox");

    root.append(button, options);
    select.insertAdjacentElement("afterend", root);

    const control = {
      select,
      root,
      button,
      value,
      options
    };

    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (select.disabled) return;
      toggleCustomSelect(control);
    });

    button.addEventListener("keydown", (event) => handleCustomSelectKeydown(event, control));
    options.addEventListener("click", (event) => {
      const option = event.target.closest("[data-value]");
      if (!option || select.disabled) return;
      chooseCustomSelectOption(control, option.dataset.value);
    });

    return control;
  });

  document.addEventListener("click", (event) => {
    if (event.target instanceof Element && !event.target.closest(".custom-select")) {
      closeAllCustomSelects();
    }
  });

  syncAllCustomSelects();
}

function syncAllCustomSelects() {
  customSelectControls.forEach(syncCustomSelect);
}

function syncCustomSelect(control) {
  const selected = control.select.selectedOptions?.[0] || control.select.options[control.select.selectedIndex];
  control.value.textContent = selected?.textContent || "";
  control.button.disabled = control.select.disabled;
  control.root.classList.toggle("is-disabled", control.select.disabled);

  control.options.innerHTML = "";
  [...control.select.options].forEach((option) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "custom-select-option";
    item.dataset.value = option.value;
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", option.selected ? "true" : "false");
    item.classList.toggle("is-selected", option.selected);

    const label = document.createElement("span");
    label.textContent = option.textContent;
    item.append(label);
    control.options.append(item);
  });
}

function toggleCustomSelect(control) {
  const shouldOpen = !control.root.classList.contains("is-open");
  closeAllCustomSelects();
  control.root.classList.toggle("is-open", shouldOpen);
  control.button.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
}

function closeAllCustomSelects() {
  customSelectControls.forEach((control) => {
    control.root.classList.remove("is-open");
    control.button.setAttribute("aria-expanded", "false");
  });
}

function chooseCustomSelectOption(control, value) {
  control.select.value = value;
  closeAllCustomSelects();
  syncCustomSelect(control);
  control.select.dispatchEvent(new Event("change", { bubbles: true }));
}

function handleCustomSelectKeydown(event, control) {
  if (control.select.disabled) return;

  if (event.key === "Escape") {
    closeAllCustomSelects();
    return;
  }

  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    toggleCustomSelect(control);
    return;
  }

  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

  event.preventDefault();
  const options = [...control.select.options];
  const currentIndex = Math.max(0, options.findIndex((option) => option.value === control.select.value));
  const direction = event.key === "ArrowDown" ? 1 : -1;
  const next = options[(currentIndex + direction + options.length) % options.length];
  if (next) {
    chooseCustomSelectOption(control, next.value);
  }
}

function syncImageProviderUI(provider) {
  const isXingJu = provider === "lingke";
  const isOpenAICompatible = provider === "openai-compatible";
  const isDefaultMode = normalizeApiProfileMode(imageApiProfileModeField?.value) === "default";
  const lingkeImageVersion = normalizeLingkeImageVersion(lingkeImageVersionField?.value);
  const imageModelField = getField("imageModel");
  const imageBaseUrlField = getField("imageBaseUrl");

  lingkeImageVersionGroup?.classList.toggle("is-hidden", !(isDefaultMode && isXingJu));

  if (imageModelField) {
    imageModelField.placeholder = isXingJu
      ? getLingkeImageModel(lingkeImageVersion)
      : isOpenAICompatible
        ? "gpt-image-2"
        : "gemini-3.1-flash-image-preview";
  }
  if (imageBaseUrlField) {
    imageBaseUrlField.placeholder = isXingJu
      ? "https://api.lingkeai.ai"
      : isOpenAICompatible
        ? "https://api.openai.com/v1"
        : "https://generativelanguage.googleapis.com/v1beta";
  }
  if (imageModelHelp) {
    imageModelHelp.textContent = !isDefaultMode
      ? "自定义 API 可从候选模型中选择，也可以手动输入模型名。"
      : isXingJu
      ? `XingJu AI 当前版本默认使用 ${getLingkeImageModel(lingkeImageVersion)} 生图。`
      : isOpenAICompatible
        ? "OpenAI 兼容生图默认可先用 gpt-image-2；不同兼容平台支持度可能不同。"
        : "Gemini 例如 gemini-3.1-flash-image-preview；不同账号、地区或套餐的可用模型可能不同。";
  }
  if (imageBaseUrlHelp) {
    imageBaseUrlHelp.textContent = isXingJu
      ? "XingJu AI 默认使用媒体生图接口，插件会自动拼接 /v1/media/generate 和 /v1/media/status。"
      : isOpenAICompatible
        ? "OpenAI Compatible 默认带入 https://api.openai.com/v1，也可以改成其他兼容网关。"
        : "Gemini 默认使用 Google 官方 REST 地址。";
  }
}

function setFieldValue(name, value) {
  const field = getField(name);
  if (field) field.value = value ?? "";
}

function setCheckboxValue(name, value) {
  const field = getField(name);
  if (field) field.checked = Boolean(value);
}

function getField(name) {
  return document.querySelector(`[name="${CSS.escape(name)}"]`);
}

function syncImageSettingsVisibility() {
  const enabled = Boolean(imageGenerationEnabledField?.checked);
  imageSettingsGroup?.classList.toggle("is-hidden", !enabled);
}

function cloneProfiles(value) {
  const source = value && typeof value === "object" ? value : {};
  return JSON.parse(JSON.stringify(source));
}

function getPromptProviderDefaults(provider) {
  if (provider === "lingke") {
    return {
      apiKey: "",
      model: getPromptModelDefault(provider),
      baseUrl: "https://api.lk888.ai/v1",
      autoAnalyze: true
    };
  }

  if (provider === "openai-compatible") {
    return {
      apiKey: "",
      model: getPromptModelDefault(provider),
      baseUrl: "https://api.openai.com/v1",
      autoAnalyze: true
    };
  }

  return {
    apiKey: "",
    model: getPromptModelDefault(provider),
    baseUrl: "https://generativelanguage.googleapis.com/v1beta",
    autoAnalyze: true
  };
}

function getPromptModelDefault(provider) {
  return PROMPT_MODEL_PRESETS[provider]?.[0]?.value || LINGKE_PROMPT_MODEL;
}

function getImageProviderDefaults(provider) {
  if (provider === "lingke") {
    return {
      imageGenerationEnabled: true,
      apiKey: "",
      model: getLingkeImageModel(lingkeImageVersionField?.value),
      baseUrl: "https://api.lingkeai.ai"
    };
  }

  if (provider === "openai-compatible") {
    return {
      imageGenerationEnabled: true,
      apiKey: "",
      model: "gpt-image-2",
      baseUrl: "https://api.openai.com/v1"
    };
  }

  return {
    imageGenerationEnabled: true,
    apiKey: "",
    model: "gemini-3.1-flash-image-preview",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta"
  };
}

function normalizePromptProfile(provider, source) {
  const defaults = getPromptProviderDefaults(provider);
  const input = source && typeof source === "object" ? source : {};
  return {
    apiKey: String(input.apiKey || ""),
    model: String(input.model || defaults.model),
    baseUrl: String(input.baseUrl || defaults.baseUrl),
    autoAnalyze: "autoAnalyze" in input ? Boolean(input.autoAnalyze) : defaults.autoAnalyze
  };
}

function normalizeImageProfile(provider, source) {
  const defaults = getImageProviderDefaults(provider);
  const input = source && typeof source === "object" ? source : {};
  const sourceModel = String(input.model || defaults.model);
  const isDefaultMode = normalizeApiProfileMode(imageApiProfileModeField?.value) === "default";
  return {
    imageGenerationEnabled:
      "imageGenerationEnabled" in input
        ? Boolean(input.imageGenerationEnabled)
        : defaults.imageGenerationEnabled,
    apiKey: String(input.apiKey || ""),
    model: isDefaultMode && provider === "lingke" && isKnownLingkeImageModel(sourceModel)
      ? getLingkeImageModel(lingkeImageVersionField?.value)
      : sourceModel,
    baseUrl: String(input.baseUrl || defaults.baseUrl)
  };
}

function normalizeLingkeImageVersion(value) {
  return String(value || "").trim() === "official" ? "official" : "economical";
}

function normalizeApiProfileMode(value) {
  return String(value || "").trim() === "custom" ? "custom" : "default";
}

function getLingkeImageModel(version) {
  return LINGKE_IMAGE_MODELS[normalizeLingkeImageVersion(version)] || LINGKE_IMAGE_MODELS.economical;
}

function isKnownLingkeImageModel(model) {
  return Object.values(LINGKE_IMAGE_MODELS).includes(String(model || "").trim());
}

function hasExtensionRuntime() {
  return Boolean(globalThis.chrome?.runtime?.id && globalThis.chrome?.runtime?.sendMessage);
}

function setStandaloneMode() {
  for (const field of form.querySelectorAll("input, select, button")) {
    field.disabled = true;
  }
    statusEl.textContent = "当前页面是本地预览。请到 chrome://extensions 打开“Guqiya Lens Preview”的扩展设置页进行配置。";
}

async function sendMessage(message) {
  const response = await chrome.runtime.sendMessage(message);
  if (!response?.ok) {
    throw new Error(response?.error || "Options request failed.");
  }
  return response.data;
}
