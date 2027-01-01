import React, { useRef, useState } from 'react';
import { Check, Copy, Download, Upload, X } from 'lucide-react';
import { UserState } from '../types/arch';
import { downloadJson } from '../utils/storage';

interface GitLabExportModalProps {
  open: boolean;
  onClose: () => void;
  userState: UserState;
  onImportState: (next: Partial<UserState>) => void;
}

const GITLAB_CI_SNIPPET = `image: node:22-alpine

cache:
  paths:
    - node_modules/

pages:
  stage: deploy
  script:
    - npm ci
    - npm run build
    - rm -rf public
    - mkdir -p public
    - cp -r dist/* public/
  artifacts:
    paths:
      - public
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH`;

export function GitLabExportModal({
  open,
  onClose,
  userState,
  onImportState,
}: GitLabExportModalProps) {
  const [copied, setCopied] = useState(false);
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const handleCopy = () => {
    navigator.clipboard?.writeText(GITLAB_CI_SNIPPET).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<UserState>;
        onImportState(parsed);
        setImportMsg('Branch mapping & progress imported.');
      } catch {
        setImportMsg('Could not read JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1b2032]/70 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="GitLab Pages & Branch Export"
    >
      <div
        className="pixel-box animate-modal-pop bg-[#fffdf8] w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b-2 border-[#1b2032]">
          <div>
            <p className="font-pixel text-xs text-[#4338ca] mb-1">HOSTING & BACKUP</p>
            <h2 className="text-xl font-bold text-[#1b2032]">GitLab Pages & Branch JSON</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="pixel-btn bg-[#f4efe6] p-1.5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          <div>
            <p className="text-sm text-[#334155] mb-3">
              This app is already a static React + Vite build with <code className="font-mono text-xs bg-[#e8e0d2] px-1.5 py-0.5">base: './'</code> and a root <code className="font-mono text-xs bg-[#e8e0d2] px-1.5 py-0.5">.gitlab-ci.yml</code> ready for GitLab Pages.
            </p>
            <div className="flex items-center justify-between bg-[#161b2e] text-[#cbd5e1] px-3 py-2 border-2 border-[#1b2032] border-b-0">
              <span className="font-mono text-xs">.gitlab-ci.yml</span>
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 text-xs font-mono text-[#fffdf8] hover:text-[#93c5fd] cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#34d399]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy YAML'}
              </button>
            </div>
            <pre className="code-scroll bg-[#161b2e] text-[#e2e8f0] font-mono text-xs p-4 overflow-x-auto border-2 border-[#1b2032] leading-relaxed">
              {GITLAB_CI_SNIPPET}
            </pre>
          </div>

          <div className="bg-[#f4efe6] border-2 border-[#1b2032] p-4">
            <h3 className="font-pixel text-xs text-[#1b2032] mb-2">SAVE OR RESTORE YOUR BRANCH NAMES</h3>
            <p className="text-xs text-[#334155] mb-4">
              Custom GitLab branch edits, cleared lectures, and Capstone notes save automatically in your browser. Export JSON to share or back up across devices.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => downloadJson('pixelarch-branches.json', userState)}
                className="pixel-btn bg-[#059669] text-[#fffdf8] px-3.5 py-2 text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="pixel-btn bg-[#fffdf8] text-[#1b2032] px-3.5 py-2 text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Import JSON
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                onChange={handleImport}
                className="hidden"
              />
            </div>
            {importMsg && (
              <p className="mt-3 font-mono text-xs text-[#065f46] font-semibold">{importMsg}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
