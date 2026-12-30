import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

type HostTab = 'firebase' | 'github';

const FIREBASE_JSON = `{
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      { "source": "**", "destination": "/index.html" }
    ]
  }
}`;

const WORKFLOW_YAML = `name: Deploy to GitHub Pages

on:
  push:
    branches: ["main"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: |
          if [ -f package-lock.json ]; then npm ci; else npm install --no-audit --no-fund; fi
      - env:
          NODE_ENV: production
        run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4`;

export function DeploySection() {
  const [host, setHost] = useState<HostTab>('firebase');
  const [copied, setCopied] = useState(false);

  const snippet = host === 'firebase' ? FIREBASE_JSON : WORKFLOW_YAML;
  const filename = host === 'firebase' ? 'firebase.json' : '.github/workflows/deploy.yml';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <section
      id="deploy"
      className="border-t border-[#262B38] py-20 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#ECEAE2]">
              Deploy static site
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#9BA3B4]">
              Every image conversion runs strictly inside the browser with no backend or API keys. Config files for both Firebase Hosting and GitHub Pages are included.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Hosting provider"
            className="inline-flex items-center gap-1 rounded-lg border border-[#262B38] bg-[#13161E] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={host === 'firebase'}
              onClick={() => {
                setHost('firebase');
                setCopied(false);
              }}
              className={`min-h-[36px] cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                host === 'firebase'
                  ? 'bg-[#262B38] text-[#F5E6A3]'
                  : 'text-[#9BA3B4] hover:text-[#ECEAE2]'
              }`}
            >
              Firebase Hosting
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={host === 'github'}
              onClick={() => {
                setHost('github');
                setCopied(false);
              }}
              className={`min-h-[36px] cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                host === 'github'
                  ? 'bg-[#262B38] text-[#F5E6A3]'
                  : 'text-[#9BA3B4] hover:text-[#ECEAE2]'
              }`}
            >
              GitHub Pages
            </button>
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
          <div>
            {host === 'firebase' ? (
              <ol className="space-y-6">
                <li className="flex gap-4">
                  <span className="font-mono text-sm font-medium text-[#F5E6A3] tabular-nums">
                    01
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#ECEAE2]">
                      Sign in and select your project
                    </h3>
                    <p className="mt-1 text-sm text-[#9BA3B4]">
                      Run <span className="font-mono text-xs text-[#ECEAE2]">npx firebase-tools login</span> then <span className="font-mono text-xs text-[#ECEAE2]">npx firebase-tools use --add</span> in the project folder.
                    </p>
                  </div>
                </li>

                <li className="flex gap-4">
                  <span className="font-mono text-sm font-medium text-[#F5E6A3] tabular-nums">
                    02
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#ECEAE2]">
                      Build the production bundle
                    </h3>
                    <p className="mt-1 text-sm text-[#9BA3B4]">
                      Run <span className="font-mono text-xs text-[#ECEAE2]">NODE_ENV=production npm run build</span> to output static files to <span className="font-mono text-xs text-[#ECEAE2]">dist/</span>.
                    </p>
                  </div>
                </li>

                <li className="flex gap-4">
                  <span className="font-mono text-sm font-medium text-[#F5E6A3] tabular-nums">
                    03
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#ECEAE2]">
                      Deploy to Firebase Hosting
                    </h3>
                    <p className="mt-1 text-sm text-[#9BA3B4]">
                      Run <span className="font-mono text-xs text-[#ECEAE2]">npx firebase-tools deploy --only hosting</span> to publish your live <span className="font-mono text-xs text-[#ECEAE2]">web.app</span> URL.
                    </p>
                  </div>
                </li>
              </ol>
            ) : (
              <ol className="space-y-6">
                <li className="flex gap-4">
                  <span className="font-mono text-sm font-medium text-[#F5E6A3] tabular-nums">
                    01
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#ECEAE2]">
                      Push the updated workflow
                    </h3>
                    <p className="mt-1 text-sm text-[#9BA3B4]">
                      The fixed workflow uses Node 22 and falls back to <span className="font-mono text-xs text-[#ECEAE2]">npm install</span> when no lockfile is committed.
                    </p>
                  </div>
                </li>

                <li className="flex gap-4">
                  <span className="font-mono text-sm font-medium text-[#F5E6A3] tabular-nums">
                    02
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#ECEAE2]">
                      Pick GitHub Actions as the source
                    </h3>
                    <p className="mt-1 text-sm text-[#9BA3B4]">
                      Open Settings → Pages and select GitHub Actions instead of Deploy from a branch. Serving the raw branch shows a blank page because browsers cannot run unbuilt TSX.
                    </p>
                  </div>
                </li>

                <li className="flex gap-4">
                  <span className="font-mono text-sm font-medium text-[#F5E6A3] tabular-nums">
                    03
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#ECEAE2]">
                      Run the workflow and open your URL
                    </h3>
                    <p className="mt-1 text-sm text-[#9BA3B4]">
                      Every push to <span className="font-mono text-xs text-[#ECEAE2]">main</span> builds <span className="font-mono text-xs text-[#ECEAE2]">dist/</span> with relative paths and publishes automatically.
                    </p>
                  </div>
                </li>
              </ol>
            )}
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#262B38] bg-[#13161E]">
            <div className="flex items-center justify-between gap-4 border-b border-[#262B38] px-5 py-3">
              <span className="font-mono text-xs text-[#9BA3B4]">
                {filename}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-md border border-[#262B38] px-2.5 py-1 text-xs font-medium text-[#ECEAE2] whitespace-nowrap shrink-0 transition-colors hover:bg-[#1B1F2A]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#F5E6A3]" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-[#ECEAE2]/90">
              <code>{snippet}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
