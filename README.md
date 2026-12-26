# FlowRubric (by CraftForGood)

100% client-side, zero-upload **User Flow Canvas & AI UX Audit Viewer**.

- **Live Demo**: https://craftforgood.github.io/flowrubric/
- **Privacy**: Strict `Content-Security-Policy` (`connect-src 'none'`, `style-src 'self'`). All screenshots and ZIP archives stay in browser memory and never leave your device.
- **No Build Step**: Pure static `index.html`, `styles.css`, and `app.js` (only external script: `JSZip` via CDN for client-side `.zip` extraction).

## Key Features
- **Interactive Inline User Flow Canvas**: Pan, zoom (`Ctrl/Cmd + wheel` scroll-safe guard), Fit-to-screen, drag-and-drop card reordering, and clickable solid ↔ dashed (`斷開`) connectors.
- **Visual Severity Spotlight**: Filter pills (`全部` / `3–4 嚴重` / `2 中等` / `1 輕微` / `0 亮點`) dim non-matching cards directly on the canvas.
- **Cross-AI Contact Sheets (`≤ 10` sheets/batch)**: Dynamic grid sizing (`2×2` / `4×4` / `5×5`) with automatic batching (`> 250` screens), horizontal strip preview, and Lightbox zoom. Works with Gemini, ChatGPT, Claude, or any image-capable AI tool — no API key required.
- **Compact Audit Summary & Optional Exports**: KPI pills, severity count chips, CSP-safe horizontal score bars, collapsed raw findings accordion, and optional local exports (`flowrubric-audit-report.md`, `flowrubric-audit.json`, `flowrubric-flow.canvas`).
- **Default SVG Demo**: Ships with original inline SVG wireframes (`FlowPulse` & `MoveDesk`) — zero real app screenshots or PII.
