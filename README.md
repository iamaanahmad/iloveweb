# ILoveWeb

A browser extension of tools for web developers, free and open source. Inspect any element's CSS, pick colors, preview responsive layouts, download page assets, capture screenshots and debug page metadata without leaving the page.

The companion project [`iloveweb-mcp`](https://github.com/iamaanahmad/iloveweb-mcp) is an MCP server that gives AI coding agents the same kind of access to a live page.

## Features

| Tool | What it does |
| --- | --- |
| Inspect | Hover any element to read its CSS. |
| Color Eyedropper | Pick colors from the page. |
| Responsive | Preview the page at device sizes. |
| Assets | Browse and download images, SVG, video, PDF and Lottie files. |
| Capture | Screenshot the visible part, a selected area, the full page or all tabs. |
| Debug | Meta tags, links, headers and spellcheck. |
| Built with | Hosting, tech stack, DNS and SSL of a site. |

Each tool can be switched on or off in the extension settings. Settings can be exported and imported.

### Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Alt+I` | Toggle Inspect |
| `Alt+C` | Toggle Color Eyedropper |
| `Alt+R` | Open page in Responsive mode |
| `Alt+S` | Capture full page |

Change them at `chrome://extensions/shortcuts`. The visible-part, selected-area and all-tabs capture commands have no default key.

## Install from source

1. Clone this repository.
2. Open `chrome://extensions` in Chrome, Edge or another Chromium browser.
3. Turn on **Developer mode**.
4. Choose **Load unpacked** and select the repository's root folder, the one that contains `manifest.json`.

The extension is Manifest V3 and needs Chrome 88 or newer. It does not require an account or license key.

## Project layout

| Path | Contents |
| --- | --- |
| `manifest.json` | Extension manifest. |
| `js/bg.js`, `js/service-worker.js` | Background logic. |
| `js/cs.js` | Content script injected into pages. |
| `js/popup`, `js/settings`, `js/responsive`, `js/capture` | Popup, settings and tool pages. |
| `*.html`, `css/` | Extension pages and styles. |

The JavaScript in `js/` is minified build output. If you have the original sources, adding them here will make contributing much easier.

## For AI agents

`iloveweb-mcp` lets coding agents open a page in a real browser, find layout overflow, inspect the CSS that applies to an element, run accessibility and SEO checks, read console errors and take screenshots. Install it from npm as `iloveweb-mcp`. See the [repository](https://github.com/iamaanahmad/iloveweb-mcp) for setup.

## License

[MIT](LICENSE). Bundled third-party libraries keep their own licenses.
