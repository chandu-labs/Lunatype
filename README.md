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

Before publishing publicly, update `SOURCE_CODE_URL` in `src/App.tsx` to point to your repository.

## Deployment (Vercel)

`vercel.json` is preconfigured for Vite static output (`dist/`) with SPA rewrites, immutable caching for `/assets/**`, and security headers.

1. Go to **vercel.com → Add New Project** and import your GitHub repository.
2. Vercel auto-detects the settings from `vercel.json` (Framework: **Vite**, Build: `NODE_ENV=production npm run build`, Output: `dist`).
3. Click **Deploy**. Every push to `main` redeploys automatically, and pull requests get preview links.

## Deployment (Firebase Hosting)

`firebase.json` is preconfigured to serve `dist/` with SPA rewrites and immutable caching for `/assets/**`.

### Automatic deploys via GitHub Actions

The workflow at `.github/workflows/firebase-hosting.yml` runs `npm run lint` and `NODE_ENV=production npm run build` on every push and pull request to `main`, and deploys to Firebase Hosting only when both checks pass on a push to `main`.

1. Enable **Hosting** once in the Firebase Console (**Build → Hosting → Get started**).
2. Generate a service account key in **Firebase Console → Project settings → Service accounts → Generate new private key**.
3. In your GitHub repo under **Settings → Secrets and variables → Actions**:
   - Add secret `FIREBASE_SERVICE_ACCOUNT` with the full contents of the JSON key file.
   - Add variable `FIREBASE_PROJECT_ID` with your Firebase project ID.

### Manual deploy

```bash
NODE_ENV=production npm run build
npx firebase-tools deploy --only hosting
```

