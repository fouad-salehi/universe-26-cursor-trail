# universe-26-cursor-trail

![Platform](https://img.shields.io/badge/platform-Web-0EA5E9?style=for-the-badge)
![Language](https://img.shields.io/badge/language-JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Styling](https://img.shields.io/badge/styling-CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Animation](https://img.shields.io/badge/animation-CSS-F97316?style=for-the-badge)
![Dependencies](https://img.shields.io/badge/dependencies-None-22C55E?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-22C55E?style=for-the-badge&logo=opensourceinitiative&logoColor=white)

## About

Universe 26 Cursor Trail is a lightweight, code-inspired cursor effect that transforms mouse and touch movement into a trail of colorful syntax tiles. Each tile features a symbol and disappears through a quick animation, shrinking into a tiny dot that matches its original color.

Built with pure HTML, CSS, and JavaScript, the project delivers a visually engaging browser effect without external libraries, frameworks, or additional dependencies.

> [!NOTE]
> **The cursor trail features:**
> - **Grid-Aligned Tiles** — Colorful square tiles arranged on a consistent invisible grid.
> - **Switchable Symbol Sets** — Code syntax, Matrix-style characters, or math symbols.
> - **Color Palettes** — Seven palettes including Dracula, Nord, Monokai, and Solarized.
> - **Settings Panel** — Adjustable tile size and lifetime, saved between visits.
> - **Touch Support** — Works with fingers on phones and tablets, not only with a mouse.
> - **Randomized Disappearance** — Tiles disappear independently to create a more natural trail.
> - **Square-to-Dot Animation** — Each tile shrinks into a small, fading circle before being removed.
> - **Lightweight Implementation** — Built entirely with native web technologies.

## Live Demo

Try Universe 26 Cursor Trail directly in your browser: [**Open Live Demo**](https://fouad-salehi.github.io/universe-26-cursor-trail/)

## Screenshots

<p align="center">
  <img src="https://github.com/user-attachments/assets/383f3441-5208-49e8-a618-3ffb51c44f02" width="32%" alt="Universe 26 Cursor Trail - Main Preview">
  <img src="https://github.com/user-attachments/assets/469f5e53-7ca9-44a7-9e09-4d0ea52d6f8c" width="32%" alt="Universe 26 Cursor Trail - Cursor Trail Detail">
  <img src="https://github.com/user-attachments/assets/e013d835-21e1-4f26-a2d6-a733824b69fa" width="32%" alt="Universe 26 Cursor Trail - Animation Preview">
</p>

## Technologies

- HTML5
- CSS3
- JavaScript
- CSS Animations
- Pointer Events
- Web Storage (`localStorage`)
- GitHub Pages

## Features

- Lightweight, browser-based cursor effect
- Mouse and touch support using Pointer Events
- Larger default tiles on touch screens for better visibility under a finger
- Safe-area and dynamic viewport handling for phones with notches
- Colorful symbol tiles with three switchable sets
- Seven color palettes with matching interface colors
- Quick light and dark toggle with SVG icons
- Settings panel with sliders for tile size and lifetime
- Settings saved in `localStorage` and restored on the next visit
- Reset button to return to the default settings
- Grid-aligned square placement
- Consistent tile sizing without overlap
- Randomized tile lifetimes
- Animated square-to-dot transitions
- Short, fast-disappearing cursor trail
- No external dependencies
- Reduced-motion preference support
- Modular project structure

## Palettes

| Palette | Mode |
|---|---|
| Dark | Dark |
| Light | Light |
| Dracula | Dark |
| Nord | Dark |
| Monokai | Dark |
| Solarized Dark | Dark |
| Solarized Light | Light |

The first visit follows the system color scheme (`prefers-color-scheme`). After that, the last selected palette is restored.

## Symbol Sets

| Set | Symbols |
|---|---|
| Code | `<` `>` `{` `}` `/` `;` `!` `=` `(` `)` |
| Matrix | `0` `1` and Katakana characters |
| Math | `∑` `∫` `π` `∞` `√` `∂` `Δ` `≈` `≠` `±` `θ` `λ` |

## Settings

Open the **Settings** button in the top-right corner to change:

- **Palette** — Choose one of the seven color palettes.
- **Symbols** — Choose between the Code, Matrix, and Math sets.
- **Square size** — From 10 px to 48 px.
- **Lifetime** — From 100 ms to 2000 ms. The minimum lifetime of each tile is always 44% of this value.

> [!TIP]
> Press `Escape` or tap outside the panel to close it. The **Theme** button next to it switches quickly between a light and a dark palette.

## Project Structure

```text
universe-26-cursor-trail/
├── index.html
├── assets/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── cursor-trail.js
├── README.md
├── LICENSE
└── .gitignore
```

## Getting Started

> [!TIP]
> **Run Locally**

1. Clone the repository:

   ```bash
   git clone https://github.com/fouad-salehi/universe-26-cursor-trail.git
   ```

2. Navigate to the project directory:

   ```bash
   cd universe-26-cursor-trail
   ```

3. Open `index.html` in your browser, or run it using a local development server.

No package installation or build process is required.

## Customization

Customize the defaults by editing the configuration values in `assets/js/cursor-trail.js`.

| Setting | Description |
|---|---|
| `DESKTOP_SIZE` | Default grid cell and tile size for mouse input. |
| `TOUCH_SIZE` | Default grid cell and tile size for touch screens. |
| `SIZE_LOWER` / `SIZE_UPPER` | Range of the size slider. |
| `DEFAULT_LIFETIME` | Default maximum tile lifetime. |
| `LIFETIME_LOWER` / `LIFETIME_UPPER` | Range of the lifetime slider. |
| `LIFETIME_RATIO` | Minimum lifetime as a fraction of the maximum lifetime. |
| `DISSOLVE_DURATION` | Controls the square-to-dot animation duration. |
| `MAX_SQUARES` | Limits the number of active tiles. |
| `SYMBOL_SETS` | Defines the available symbol sets and their characters. |
| `THEMES` | Defines each palette, its mode, background, text color, and tile colors. |
| `STORAGE_KEY` | The `localStorage` key used to save the settings. |

To add a new palette, add an entry to `THEMES` in `assets/js/cursor-trail.js` and a matching `:root[data-theme="..."]` block in `assets/css/style.css`. To add a new symbol set, add an entry to `SYMBOL_SETS`. Both appear in the settings panel automatically.

The visual appearance and animation can be adjusted in `assets/css/style.css`.

## Project Goals

- Explore creative cursor interactions using native web technologies.
- Build a lightweight and dependency-free visual effect.
- Demonstrate grid-based positioning and randomized CSS animations.
- Provide a modular codebase that is easy to understand and customize.

## Author

**[Fouad Salehi](https://github.com/fouad-salehi)**

## Credits

The original code is by [Fouad Salehi](https://github.com/fouad-salehi). The palettes, symbol sets, settings panel, touch support, and footer credit were added as small modifications by [THE INTERNET IS A HELLHOLE](https://github.com/theinternetisahellhole).

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
