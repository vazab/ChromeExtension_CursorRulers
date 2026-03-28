(() => {
  const DEFAULTS = {
    enabled: false,
    thickness: 20,
    color: "#252525",
    opacity: 0.15
  };

  const horizontal = document.createElement("div");
  horizontal.id = "cursor-ruler-horizontal";

  const vertical = document.createElement("div");
  vertical.id = "cursor-ruler-vertical";

  let currentSettings = { ...DEFAULTS };
  let lastX = null;
  let lastY = null;

  function ensureElements() {
    const container = document.body || document.documentElement;
    if (!container.contains(horizontal)) {
      container.appendChild(horizontal);
    }
    if (!container.contains(vertical)) {
      container.appendChild(vertical);
    }
  }

  function hexToRgba(hex, opacity) {
    const safeHex = (hex || "#000000").replace("#", "");
    const fullHex = safeHex.length === 3 ? safeHex.split("").map((c) => c + c).join("") : safeHex;
    const r = parseInt(fullHex.substring(0, 2), 16);
    const g = parseInt(fullHex.substring(2, 4), 16);
    const b = parseInt(fullHex.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }

  function applySettings(settings) {
    currentSettings = { ...DEFAULTS, ...settings };

    const half = currentSettings.thickness / 2;
    const bg = hexToRgba(currentSettings.color, currentSettings.opacity);
    const display = currentSettings.enabled ? "block" : "none";

    horizontal.style.cssText = `
      position: fixed;
      left: 0;
      width: 100vw;
      height: ${currentSettings.thickness}px;
      margin-top: -${half}px;
      background: ${bg};
      pointer-events: none;
      z-index: 2147483647;
      display: ${display};
      box-sizing: border-box;
    `;

    vertical.style.cssText = `
      position: fixed;
      top: 0;
      height: 100vh;
      width: ${currentSettings.thickness}px;
      margin-left: -${half}px;
      background: ${bg};
      pointer-events: none;
      z-index: 2147483647;
      display: ${display};
      box-sizing: border-box;
    `;
  }

  function updatePosition(event) {
    if (!currentSettings.enabled) return;

    const x = event.clientX;
    const y = event.clientY;

    if (x === lastX && y === lastY) return;

    lastX = x;
    lastY = y;

    horizontal.style.top = `${y}px`;
    vertical.style.left = `${x}px`;
  }

  ensureElements();

  chrome.storage.local.get(DEFAULTS, (settings) => {
    applySettings(settings);
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") return;

    const updatedSettings = { ...currentSettings };

    for (const key in changes) {
      updatedSettings[key] = changes[key].newValue;
    }

    applySettings(updatedSettings);
  });

  document.addEventListener("mousemove", updatePosition, { passive: true });
})();