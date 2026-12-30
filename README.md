# Lunatype

Convert any image into directional moon emoji art directly in your browser.

```text
🌕🌕🌕🌕🌕🌕🌕🌕🌕🌕🌕🌕🌕
🌕🌕🌕🌕🌒🌕🌖🌒🌕🌕🌕🌕🌕
🌕🌕🌕🌖🌑🌓🌑🌑🌕🌕🌕🌕🌕
🌕🌕🌕🌗🌑🌑🌑🌑🌔🌕🌕🌕🌕
🌕🌕🌕🌘🌙🌑🌙🌑🌔🌕🌕🌕🌕
🌕🌕🌕🌖🌑🌑🌑🌑🌕🌕🌑🌕🌕
🌕🌕🌕🌕🌘🌑🌑🌔🌕🌕🌑🌕🌕
🌕🌕🌕🌕🌘🌑🌑🌑🌔🌖🌑🌕🌕
🌕🌕🌕🌕🌑🌑🌑🌑🌒🌑🌒🌕🌕
🌕🌕🌕🌕🌑🌑🌑🌑🌑🌒🌕🌕🌕
```

## Features

- **Directional phase matching:** Divides each circular cell into four vertical strips to match left-to-right light falloff across `🌑 🌒 🌓 🌔 🌕 🌖 🌗 🌘` for sharper curves and silhouettes.
- **Multiple modes & palettes:** Switch between Directional, Brightness, and Floyd–Steinberg Dithered conversion, with Full (8), 5-Step, and High-Contrast palettes.
- **Highlight glints:** Optional `🌙` accent pass to catch bright eyes or specular highlights inside dark silhouettes.
- **Interactive studio:** Upload, drag-and-drop, or paste (`Ctrl+V`) any image; preview on Ink, Slate, Black, or Paper backdrops; compare side-by-side with a split divider; or hand-tweak cells in Paint mode with Undo.
- **Flexible exports:** Copy as line-broken rows or a flat single-line string, or export as a `.txt` file or high-resolution `.png` card.
- **Built-in gallery:** Includes the classic 13×10 moon cat and four bundled high-contrast starter portraits.

## Privacy

Lunatype does not store, upload, or track any data. There is no backend, database, cookie usage, or `localStorage` persistence—every image is processed locally in memory on an HTML5 canvas.

## Local Development

Requires **Node.js 22+**.

```bash
npm install
npm run dev
```

Available scripts:

- `npm run dev` — start the Vite dev server on port 3000
- `npm run lint` — run TypeScript typechecking (`tsc --noEmit`)
- `NODE_ENV=production npm run build` — build the production bundle to `dist/`
- `npm run preview` — preview the built `dist/` site locally
