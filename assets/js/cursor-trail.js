const DESKTOP_SIZE = 18;
const TOUCH_SIZE = 24;
const MIN_LIFETIME = 220;
const MAX_LIFETIME = 500;
const DISSOLVE_DURATION = 50;
const MAX_SQUARES = 500;
const STORAGE_KEY = "cursor-trail-theme";

const SYMBOLS = ["<", ">", "{", "}", "/", ";", "!", "=", "(", ")"];

const THEMES = {
  dark: {
    background: "#0d1117",
    icon: "☀",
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
    background: "#ffffff",
    icon: "☾",
    colors: [
      "#0969da",
      "#8250df",
      "#1a7f37",
      "#bf3989",
      "#bc4c00",
      "#0550ae",
      "#6639ba"
    ]
  }
};

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
const SIZE = isTouchDevice ? TOUCH_SIZE : DESKTOP_SIZE;

document.documentElement.style.setProperty("--square-size", `${SIZE}px`);

const toggleButton = document.getElementById("theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');

const occupiedCells = new Map();
const activeSquares = new Set();

let lastCell = null;
let currentTheme = document.documentElement.getAttribute("data-theme");

if (!THEMES[currentTheme]) {
  currentTheme = "dark";
}

function applyTheme(name) {
  currentTheme = name;

  document.documentElement.setAttribute("data-theme", name);

  if (themeMeta) {
    themeMeta.setAttribute("content", THEMES[name].background);
  }

  if (toggleButton) {
    toggleButton.textContent = THEMES[name].icon;
    toggleButton.setAttribute(
      "aria-label",
      name === "dark" ? "Switch to light theme" : "Switch to dark theme"
    );
  }

  try {
    localStorage.setItem(STORAGE_KEY, name);
  } catch (error) {}
}

function getCell(x, y) {
  return {
    x: Math.floor(x / SIZE),
    y: Math.floor(y / SIZE)
  };
}

function cellKey(x, y) {
  return `${x},${y}`;
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function isToggleEvent(event) {
  return Boolean(event.target.closest && event.target.closest("#theme-toggle"));
}

function createSquare(cellX, cellY) {
  const key = cellKey(cellX, cellY);

  if (occupiedCells.has(key)) return;
  if (activeSquares.size >= MAX_SQUARES) return;

  const square = document.createElement("div");
  square.className = "code-square";

  const colors = THEMES[currentTheme].colors;

  const symbol = SYMBOLS[
    Math.floor(Math.random() * SYMBOLS.length)
  ];

  const color = colors[
    Math.floor(Math.random() * colors.length)
  ];

  square.textContent = symbol;
  square.style.left = `${cellX * SIZE}px`;
  square.style.top = `${cellY * SIZE}px`;
  square.style.color = color;
  square.style.backgroundColor = `${color}20`;
  square.style.border = `1px solid ${color}90`;

  occupiedCells.set(key, square);
  activeSquares.add(square);
  document.body.appendChild(square);

  const lifetime = randomBetween(
    MIN_LIFETIME,
    MAX_LIFETIME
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

  if (isToggleEvent(event)) {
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

if (toggleButton) {
  toggleButton.addEventListener("click", () => {
    applyTheme(currentTheme === "dark" ? "light" : "dark");
  });
}

window.addEventListener("pointerdown", (event) => {
  if (reducedMotion) return;

  if (isToggleEvent(event)) {
    lastCell = null;
    return;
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
  event.preventDefault();
}, { passive: false });

applyTheme(currentTheme);
