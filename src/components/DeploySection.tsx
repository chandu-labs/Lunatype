import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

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
          node-version: 20
          cache: "npm"
      - run: npm ci
      - run: npm run build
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
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(WORKFLOW_YAML);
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
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#ECEAE2]">
              Host on GitHub Pages
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#9BA3B4]">
              Every image conversion runs strictly inside the browser with no backend or API keys. Relative asset paths and a GitHub Actions workflow are already configured so publishing takes under a minute.
            </p>

            <ol className="mt-8 space-y-6">
              <li className="flex gap-4">
                <span className="font-mono text-sm font-medium text-[#F5E6A3] tabular-nums">
                  01
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#ECEAE2]">
                    Push this repository to GitHub
                  </h3>
                  <p className="mt-1 text-sm text-[#9BA3B4]">
                    Include the built-in <span className="font-mono text-xs text-[#ECEAE2]">.github/workflows/deploy.yml</span> file and relative <span className="font-mono text-xs text-[#ECEAE2]">base: './'</span> setting in Vite.
                  </p>
                </div>
              </li>

              <li className="flex gap-4">
                <span className="font-mono text-sm font-medium text-[#F5E6A3] tabular-nums">
                  02
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#ECEAE2]">
                    Switch Pages source to GitHub Actions
                  </h3>
                  <p className="mt-1 text-sm text-[#9BA3B4]">
                    Open repository Settings → Pages, then pick GitHub Actions under Build and deployment.
                  </p>
                </div>
              </li>

              <li className="flex gap-4">
                <span className="font-mono text-sm font-medium text-[#F5E6A3] tabular-nums">
                  03
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#ECEAE2]">
                    Share your static link
                  </h3>
                  <p className="mt-1 text-sm text-[#9BA3B4]">
                    Every push to <span className="font-mono text-xs text-[#ECEAE2]">main</span> builds <span className="font-mono text-xs text-[#ECEAE2]">dist/</span> and publishes straight to your <span className="font-mono text-xs text-[#ECEAE2]">github.io</span> address.
                  </p>
                </div>
              </li>
            </ol>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#262B38] bg-[#13161E]">
            <div className="flex items-center justify-between gap-4 border-b border-[#262B38] px-5 py-3">
              <span className="font-mono text-xs text-[#9BA3B4]">
                .github/workflows/deploy.yml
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
                    Copy YAML
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-[#ECEAE2]/90">
              <code>{WORKFLOW_YAML}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
