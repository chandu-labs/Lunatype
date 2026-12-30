import { Upload } from 'lucide-react';

interface HeaderProps {
  onUploadClick: () => void;
}

export function Header({ onUploadClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#262B38]/90 bg-[#0B0D12]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-6 py-4">
        <a
          href="#studio"
          className="font-display text-xl font-semibold tracking-tight text-[#ECEAE2] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5E6A3]"
        >
          Lunatype
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-medium text-[#9BA3B4] md:flex"
        >
          <a
            href="#studio"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#ECEAE2] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5E6A3]"
          >
            Studio
          </a>
          <a
            href="#gallery"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#ECEAE2] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5E6A3]"
          >
            Gallery
          </a>
          <a
            href="#palette"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#ECEAE2] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5E6A3]"
          >
            Palette
          </a>
          <a
            href="#deploy"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#ECEAE2] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5E6A3]"
          >
            Deploy
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onUploadClick}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-[#F5E6A3] px-4 py-2 text-sm font-semibold text-[#0B0D12] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FAF0C2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5E6A3]"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            Upload Image
          </button>
        </div>
      </div>
    </header>
  );
}
