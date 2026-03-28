document.addEventListener("DOMContentLoaded", () => {
  const DEFAULTS = {
    enabled: false,
    thickness: 20,
    color: "#252525",
    opacity: 0.15
  };

  const enabledEl = document.getElementById("enabled");
  const thicknessEl = document.getElementById("thickness");
  const colorEl = document.getElementById("color");
  const opacityEl = document.getElementById("opacity");
  const resetEl = document.getElementById("reset");

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function normalizeSettings(raw) {
    const settings = { ...DEFAULTS, ...raw };

    settings.thickness = clamp(parseInt(settings.thickness, 10) || DEFAULTS.thickness, 1, 200);
    settings.opacity = clamp(parseFloat(settings.opacity), 0, 1);

    if (Number.isNaN(settings.opacity)) {
      settings.opacity = DEFAULTS.opacity;
    }

    if (!/^#([0-9a-fA-F]{6})$/.test(settings.color)) {
      settings.color = DEFAULTS.color;
    }

    settings.enabled = Boolean(settings.enabled);

    return settings;
  }

  function render(settings) {
    enabledEl.checked = settings.enabled;
    thicknessEl.value = settings.thickness;
    colorEl.value = settings.color;
    opacityEl.value = settings.opacity;
  }

  function getFormSettings() {
    return normalizeSettings({
      enabled: enabledEl.checked,
      thickness: thicknessEl.value,
      color: colorEl.value,
      opacity: opacityEl.value
    });
  }

  function saveSettings() {
    const settings = getFormSettings();
    render(settings);
    chrome.storage.local.set(settings);
  }

  function resetSettings() {
    render(DEFAULTS);
    chrome.storage.local.set(DEFAULTS);
  }

  chrome.storage.local.get(DEFAULTS, (stored) => {
    const settings = normalizeSettings(stored);
    render(settings);
    chrome.storage.local.set(settings);
  });

  enabledEl.addEventListener("change", saveSettings);
  thicknessEl.addEventListener("input", saveSettings);
  colorEl.addEventListener("input", saveSettings);
  opacityEl.addEventListener("input", saveSettings);
  resetEl.addEventListener("click", resetSettings);
});