const DESKTOP_SIZE = 18;
const TOUCH_SIZE = 24;
const SIZE_LOWER = 10;
const SIZE_UPPER = 48;
const DEFAULT_LIFETIME = 500;
const LIFETIME_LOWER = 100;
const LIFETIME_UPPER = 2000;
const LIFETIME_RATIO = 0.44;
const DISSOLVE_DURATION = 50;
const MAX_SQUARES = 500;
const STORAGE_KEY = "cursor-trail-settings";
const UI_SELECTOR = "#toolbar, #settings-panel, #site-footer";

const SYMBOL_SETS = {
  code: {
    label: "Code",
    preview: "</>",
    symbols: ["<", ">", "{", "}", "/", ";", "!", "=", "(", ")"]
  },
  matrix: {
    label: "Matrix",
    preview: "01ア",
    symbols: [
      "0", "1", "ア", "イ", "ウ", "エ", "オ", "カ", "キ",
      "ク", "ケ", "コ", "サ", "シ", "ス", "セ", "ソ"
    ]
  },
  math: {
    label: "Math",
    preview: "∑∫π",
    symbols: ["∑", "∫", "π", "∞", "√", "∂", "Δ", "≈", "≠", "±", "θ", "λ"]
  }
};

const THEMES = {
  dark: {
    label: "Dark",
    mode: "dark",
    background: "#0d1117",
    text: "#e6edf3",
    colors: [
      "#58a6ff",
      "#bc8cff",
      "#3fb950",
      "#f778ba",
      "#ffa657",
      "#79c0ff",
      "#d2a8ff"
    ]
  },
  light: {
    label: "Light",
    mode: "light",
    background: "#ffffff",
    text: "#24292f",
    colors: [
      "#0969da",
      "#8250df",
      "#1a7f37",
      "#bf3989",
      "#bc4c00",
      "#0550ae",
      "#6639ba"
    ]
  },
  dracula: {
    label: "Dracula",
    mode: "dark",
    background: "#282a36",
    text: "#f8f8f2",
    colors: [
      "#8be9fd",
      "#50fa7b",
      "#ffb86c",
      "#ff79c6",
      "#bd93f9",
      "#ff5555",
      "#f1fa8c"
    ]
  },
  nord: {
    label: "Nord",
    mode: "dark",
    background: "#2e3440",
    text: "#eceff4",
    colors: [
      "#88c0d0",
      "#81a1c1",
      "#5e81ac",
      "#a3be8c",
      "#ebcb8b",
      "#d08770",
      "#b48ead"
    ]
  },
  monokai: {
    label: "Monokai",
    mode: "dark",
    background: "#272822",
    text: "#f8f8f2",
    colors: [
      "#f92672",
      "#a6e22e",
      "#66d9ef",
      "#fd971f",
      "#ae81ff",
      "#e6db74"
    ]
  },
  "solarized-dark": {
    label: "Solarized Dark",
    mode: "dark",
    background: "#002b36",
    text: "#93a1a1",
    colors: [
      "#b58900",
      "#cb4b16",
      "#dc322f",
      "#d33682",
      "#6c71c4",
      "#268bd2",
      "#2aa198",
      "#859900"
    ]
  },
  "solarized-light": {
    label: "Solarized Light",
    mode: "light",
    background: "#fdf6e3",
    text: "#586e75",
    colors: [
      "#b58900",
      "#cb4b16",
      "#dc322f",
      "#d33682",
      "#6c71c4",
      "#268bd2",
      "#2aa198",
      "#859900"
    ]
  }
};

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;

const DEFAULT_SETTINGS = {
  theme: window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark",
  symbols: "code",
  size: isTouchDevice ? TOUCH_SIZE : DESKTOP_SIZE,
  lifetime: DEFAULT_LIFETIME
};

const toggleButton = document.getElementById("theme-toggle");
const settingsToggle = document.getElementById("settings-toggle");
const settingsPanel = document.getElementById("settings-panel");
const paletteOptions = document.getElementById("palette-options");
const symbolOptions = document.getElementById("symbol-options");
const sizeInput = document.getElementById("size-input");
const sizeOutput = document.getElementById("size-output");
const lifetimeInput = document.getElementById("lifetime-input");
const lifetimeOutput = document.getElementById("lifetime-output");
const resetButton = document.getElementById("reset-settings");
const themeMeta = document.querySelector('meta[name="theme-color"]');

const paletteButtons = new Map();
const symbolButtons = new Map();
const occupiedCells = new Map();
const activeSquares = new Set();

let lastCell = null;

function has(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function loadSettings() {
  const loaded = { ...DEFAULT_SETTINGS };

  let stored = null;

  try {
    stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch (error) {}

  if (!stored || typeof stored !== "object") return loaded;

  if (has(THEMES, stored.theme)) {
    loaded.theme = stored.theme;
  }

  if (has(SYMBOL_SETS, stored.symbols)) {
    loaded.symbols = stored.symbols;
  }

  if (Number.isFinite(stored.size)) {
    loaded.size = clamp(Math.round(stored.size), SIZE_LOWER, SIZE_UPPER);
  }

  if (Number.isFinite(stored.lifetime)) {
    loaded.lifetime = clamp(Math.round(stored.lifetime), LIFETIME_LOWER, LIFETIME_UPPER);
  }

  return loaded;
}

const settings = loadSettings();

function saveSettings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {}
}

function clearSquares() {
  activeSquares.forEach((square) => square.remove());
  activeSquares.clear();
  occupiedCells.clear();
  lastCell = null;
}

function applyTheme() {
  const theme = THEMES[settings.theme];
  const isDark = theme.mode === "dark";

  document.documentElement.setAttribute("data-theme", settings.theme);

  if (themeMeta) {
    themeMeta.setAttribute("content", theme.background);
  }

  toggleButton.setAttribute(
    "aria-label",
    isDark ? "Switch to light theme" : "Switch to dark theme"
  );
  toggleButton.setAttribute("aria-pressed", String(isDark));

  paletteButtons.forEach((button, name) => {
    button.setAttribute("aria-pressed", String(name === settings.theme));
  });
}

function applySymbols() {
  symbolButtons.forEach((button, name) => {
    button.setAttribute("aria-pressed", String(name === settings.symbols));
  });
}

function applySize() {
  document.documentElement.style.setProperty("--square-size", `${settings.size}px`);
  sizeInput.value = String(settings.size);
  sizeOutput.textContent = `${settings.size} px`;
  clearSquares();
}

function applyLifetime() {
  lifetimeInput.value = String(settings.lifetime);
  lifetimeOutput.textContent = `${settings.lifetime} ms`;
}

function buildPalette() {
  Object.keys(THEMES).forEach((name) => {
    const theme = THEMES[name];

    const button = document.createElement("button");
    button.type = "button";
    button.className = "palette-option";
    button.style.setProperty("--swatch-bg", theme.background);
    button.style.setProperty("--swatch-text", theme.text);

    const dots = document.createElement("span");
    dots.className = "palette-dots";

    theme.colors.slice(0, 3).forEach((color) => {
      const dot = document.createElement("span");
      dot.style.backgroundColor = color;
      dots.appendChild(dot);
    });

    const label = document.createElement("span");
    label.textContent = theme.label;

    button.append(dots, label);

    button.addEventListener("click", () => {
      settings.theme = name;
      applyTheme();
      saveSettings();
    });

    paletteOptions.appendChild(button);
    paletteButtons.set(name, button);
  });
}

function buildSymbols() {
  Object.keys(SYMBOL_SETS).forEach((name) => {
    const set = SYMBOL_SETS[name];

    const button = document.createElement("button");
    button.type = "button";
    button.className = "symbol-option";

    const label = document.createElement("span");
    label.textContent = set.label;

    const preview = document.createElement("span");
    preview.className = "symbol-preview";
    preview.textContent = set.preview;

    button.append(label, preview);

    button.addEventListener("click", () => {
      settings.symbols = name;
      applySymbols();
      saveSettings();
    });

    symbolOptions.appendChild(button);
    symbolButtons.set(name, button);
  });
}

function setPanelOpen(open) {
  settingsPanel.hidden = !open;
  settingsToggle.setAttribute("aria-expanded", String(open));
  settingsToggle.setAttribute("aria-label", open ? "Close settings" : "Open settings");
}

function getCell(x, y) {
  return {
    x: Math.floor(x / settings.size),
    y: Math.floor(y / settings.size)
  };
}

function cellKey(x, y) {
  return `${x},${y}`;
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function isUiEvent(event) {
  return Boolean(event.target.closest && event.target.closest(UI_SELECTOR));
}

function createSquare(cellX, cellY) {
  const key = cellKey(cellX, cellY);

  if (occupiedCells.has(key)) return;
  if (activeSquares.size >= MAX_SQUARES) return;

  const square = document.createElement("div");
  square.className = "code-square";

  const size = settings.size;
  const colors = THEMES[settings.theme].colors;
  const symbols = SYMBOL_SETS[settings.symbols].symbols;

  const symbol = symbols[
    Math.floor(Math.random() * symbols.length)
  ];

  const color = colors[
    Math.floor(Math.random() * colors.length)
  ];

  square.textContent = symbol;
  square.style.left = `${cellX * size}px`;
  square.style.top = `${cellY * size}px`;
  square.style.color = color;
  square.style.backgroundColor = `${color}20`;
  square.style.border = `1px solid ${color}90`;

  occupiedCells.set(key, square);
  activeSquares.add(square);
  document.body.appendChild(square);

  const lifetime = randomBetween(
    Math.round(settings.lifetime * LIFETIME_RATIO),
    settings.lifetime
  );

  window.setTimeout(() => {
    if (!square.isConnected) return;

    square.classList.add("dissolving");

    window.setTimeout(() => {
      square.remove();
      activeSquares.delete(square);

      if (occupiedCells.get(key) === square) {
        occupiedCells.delete(key);
      }
    }, DISSOLVE_DURATION);
  }, lifetime);
}

function drawGridLine(x0, y0, x1, y1) {
  let dx = Math.abs(x1 - x0);
  let dy = Math.abs(y1 - y0);
  let sx = x0 < x1 ? 1 : -1;
  let sy = y0 < y1 ? 1 : -1;
  let error = dx - dy;

  while (true) {
    createSquare(x0, y0);

    if (x0 === x1 && y0 === y1) break;

    const doubledError = 2 * error;

    if (doubledError > -dy) {
      error -= dy;
      x0 += sx;
    }

    if (doubledError < dx) {
      error += dx;
      y0 += sy;
    }
  }
}

function handleMove(event) {
  if (reducedMotion) return;

  if (isUiEvent(event)) {
    lastCell = null;
    return;
  }

  const cell = getCell(event.clientX, event.clientY);

  if (!lastCell) {
    createSquare(cell.x, cell.y);
    lastCell = cell;
    return;
  }

  if (cell.x !== lastCell.x || cell.y !== lastCell.y) {
    drawGridLine(
      lastCell.x,
      lastCell.y,
      cell.x,
      cell.y
    );

    lastCell = cell;
  }
}

function resetTrail() {
  lastCell = null;
}

toggleButton.addEventListener("click", () => {
  settings.theme = THEMES[settings.theme].mode === "dark" ? "light" : "dark";
  applyTheme();
  saveSettings();
});

settingsToggle.addEventListener("click", () => {
  setPanelOpen(settingsPanel.hidden);
});

sizeInput.addEventListener("input", () => {
  settings.size = clamp(Number(sizeInput.value), SIZE_LOWER, SIZE_UPPER);
  applySize();
  saveSettings();
});

lifetimeInput.addEventListener("input", () => {
  settings.lifetime = clamp(Number(lifetimeInput.value), LIFETIME_LOWER, LIFETIME_UPPER);
  applyLifetime();
  saveSettings();
});

resetButton.addEventListener("click", () => {
  Object.assign(settings, DEFAULT_SETTINGS);

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {}

  applyTheme();
  applySymbols();
  applySize();
  applyLifetime();
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !settingsPanel.hidden) {
    setPanelOpen(false);
    settingsToggle.focus();
  }
});

window.addEventListener("pointerdown", (event) => {
  if (isUiEvent(event)) {
    lastCell = null;
    return;
  }

  if (!settingsPanel.hidden) {
    setPanelOpen(false);
  }

  lastCell = null;
  handleMove(event);
}, { passive: true });

window.addEventListener("pointermove", handleMove, { passive: true });

window.addEventListener("pointerup", (event) => {
  if (event.pointerType !== "mouse") {
    resetTrail();
  }
});

window.addEventListener("pointercancel", resetTrail);
window.addEventListener("pointerleave", resetTrail);
window.addEventListener("blur", resetTrail);

window.addEventListener("touchmove", (event) => {
  if (isUiEvent(event)) return;

  event.preventDefault();
}, { passive: false });

buildPalette();
buildSymbols();
applyTheme();
applySymbols();
applySize();
applyLifetime();
