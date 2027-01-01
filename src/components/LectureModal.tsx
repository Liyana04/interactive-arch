import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  GitBranch,
  RotateCcw,
  X,
} from 'lucide-react';
import { LectureItem } from '../types/arch';
import { LectureSimulation } from './Simulations';

interface LectureModalProps {
  lecture: LectureItem | null;
  branchValue: string;
  isExplored: boolean;
  onClose: () => void;
  onBranchChange: (lectureId: number, branch: string) => void;
  onToggleExplored: (lectureId: number) => void;
  onNavigate: (lectureId: number) => void;
  onSound?: (kind: 'click' | 'success' | 'error') => void;
}

export function LectureModal({
  lecture,
  branchValue,
  isExplored,
  onClose,
  onBranchChange,
  onToggleExplored,
  onNavigate,
  onSound,
}: LectureModalProps) {
  const [snippetIdx, setSnippetIdx] = useState(0);
  const [guideTab, setGuideTab] = useState<'story' | 'flow' | 'exercises' | 'qa'>('story');

  useEffect(() => {
    setSnippetIdx(0);
    setGuideTab('story');
  }, [lecture?.id]);

  useEffect(() => {
    if (!lecture) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && lecture.id > 1) onNavigate(lecture.id - 1);
      if (e.key === 'ArrowRight' && lecture.id < 28) onNavigate(lecture.id + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lecture, onClose, onNavigate]);

  if (!lecture) return null;

  const activeSnippet = lecture.snippets[snippetIdx] ?? lecture.snippets[0];
  const isCustomBranch = branchValue !== lecture.defaultBranch;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1b2032]/75 flex items-center justify-center p-2 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Lecture ${lecture.id}: ${lecture.title}`}
    >
      <div
        className="pixel-box animate-modal-pop bg-[#fffdf8] w-[95vw] md:w-[82vw] max-w-6xl h-[88vh] md:h-[82vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="bg-[#1b2032] text-[#fffdf8] px-4 sm:px-6 py-3 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="font-mono text-xs bg-[#f4efe6] text-[#1b2032] px-2.5 py-1 border-2 border-[#fffdf8] hover:bg-[#fde68a] flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              back
            </button>
            <div className="min-w-0">
              <p className="font-pixel text-[10px] text-[#fde68a] truncate">
                LECTURE {String(lecture.id).padStart(2, '0')} · {lecture.phase.toUpperCase()}
              </p>
              <h2 className="text-sm sm:text-lg font-bold truncate">{lecture.title}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleExplored(lecture.id)}
              className={`px-2.5 py-1 text-xs font-semibold border-2 flex items-center gap-1.5 cursor-pointer ${
                isExplored
                  ? 'bg-[#059669] text-[#fffdf8] border-[#6ee7b7]'
                  : 'bg-[#fffdf8] text-[#1b2032] border-[#fffdf8] hover:bg-[#f4efe6]'
              }`}
            >
              {isExplored ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isExplored ? 'Cleared' : 'Mark Cleared'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close detail view"
              className="p-1 text-[#fffdf8] hover:text-[#fde68a] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main 2-column scrollable body */}
        <div className="flex-1 overflow-y-auto grid lg:grid-cols-12 divide-y-2 lg:divide-y-0 lg:divide-x-2 divide-[#1b2032]">
          {/* Left: Interactive simulation + explanation */}
          <div className="lg:col-span-7 p-4 sm:p-6 space-y-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="font-pixel text-xs text-[#4338ca]">
                  LIVE SIMULATION
                </span>
                {lecture.metricsNote && (
                  <span className="font-mono text-[11px] text-[#475569]">
                    {lecture.metricsNote}
                  </span>
                )}
              </div>
              <LectureSimulation kind={lecture.simulation} onSound={onSound} />
            </div>

            <div className="pt-4 border-t-2 border-dashed border-[#cbd5e1]">
              <h3 className="font-pixel text-xs text-[#1b2032] mb-2">HOW IT WORKS</h3>
              <p className="text-sm leading-relaxed text-[#334155] mb-3">{lecture.summary}</p>
              <ul className="space-y-1.5 text-sm text-[#1b2032]">
                {lecture.keyPoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <span className="font-pixel text-[10px] text-[#4338ca] mt-1">■</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {lecture.deepGuide && (
              <div className="pt-4 border-t-2 border-[#1b2032] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-pixel text-xs text-[#d97706]">
                    EXPLAINED SIMPLY · STUDY GUIDE
                  </h3>
                  <div className="flex flex-wrap gap-1">
                    {([
                      { id: 'story', label: 'Story & Terms' },
                      { id: 'flow', label: 'Flow & Failures' },
                      { id: 'exercises', label: 'Lab Exercises' },
                      { id: 'qa', label: 'Mentor Q&A' },
                    ] as const).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setGuideTab(tab.id)}
                        className={`px-2 py-1 text-[11px] font-mono font-semibold border-2 border-[#1b2032] cursor-pointer ${
                          guideTab === tab.id
                            ? 'bg-[#1b2032] text-[#fffdf8]'
                            : 'bg-[#f4efe6] text-[#1b2032] hover:bg-[#fef3c7]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {guideTab === 'story' && (
                  <div className="space-y-3">
                    <div className="bg-[#fef3c7] border-2 border-[#1b2032] p-3">
                      <p className="font-pixel text-[10px] text-[#92400e] mb-1">IN ONE MINUTE</p>
                      <p className="text-xs sm:text-sm font-semibold text-[#1b2032] leading-relaxed">
                        {lecture.deepGuide.oneMinuteStory}
                      </p>
                      <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">
                        {lecture.deepGuide.analogyNote}
                      </p>
                    </div>

                    <div className="overflow-x-auto border-2 border-[#1b2032]">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#1b2032] text-[#fffdf8] font-mono">
                            <th className="px-3 py-1.5 border-r border-[#334155]">Word</th>
                            <th className="px-3 py-1.5">Plain meaning</th>
                          </tr>
                        </thead>
                        <tbody>
                          {lecture.deepGuide.glossary.map((g, i) => (
                            <tr key={g.term} className={i % 2 === 0 ? 'bg-[#fffdf8]' : 'bg-[#f4efe6]'}>
                              <td className="px-3 py-1.5 font-mono font-bold text-[#4338ca] border-t border-r border-[#cbd5e1] whitespace-nowrap">
                                {g.term}
                              </td>
                              <td className="px-3 py-1.5 text-[#1b2032] border-t border-[#cbd5e1]">
                                {g.meaning}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {guideTab === 'flow' && (
                  <div className="space-y-3">
                    <div className="overflow-x-auto border-2 border-[#1b2032]">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#1b2032] text-[#fffdf8] font-mono">
                            <th className="px-3 py-1.5 border-r border-[#334155] whitespace-nowrap">Step</th>
                            <th className="px-3 py-1.5">In plain words</th>
                          </tr>
                        </thead>
                        <tbody>
                          {lecture.deepGuide.sequenceSteps.map((s, i) => (
                            <tr key={s.step} className={i % 2 === 0 ? 'bg-[#fffdf8]' : 'bg-[#f4efe6]'}>
                              <td className="px-3 py-1.5 font-mono font-bold text-[#059669] border-t border-r border-[#cbd5e1] whitespace-nowrap">
                                {s.step}
                              </td>
                              <td className="px-3 py-1.5 text-[#1b2032] border-t border-[#cbd5e1]">
                                {s.plain}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="overflow-x-auto border-2 border-[#1b2032]">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#991b1b] text-[#fffdf8] font-mono">
                            <th className="px-3 py-1.5 border-r border-[#b91c1c]">When things go wrong</th>
                            <th className="px-3 py-1.5">What happens</th>
                          </tr>
                        </thead>
                        <tbody>
                          {lecture.deepGuide.failures.map((f, i) => (
                            <tr key={f.scenario} className={i % 2 === 0 ? 'bg-[#fffdf8]' : 'bg-[#fef2f2]'}>
                              <td className="px-3 py-1.5 font-semibold text-[#991b1b] border-t border-r border-[#fecaca]">
                                {f.scenario}
                              </td>
                              <td className="px-3 py-1.5 text-[#1b2032] border-t border-[#fecaca]">
                                {f.whatHappens}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {guideTab === 'exercises' && (
                  <div className="space-y-2.5">
                    {lecture.deepGuide.exercises.map((ex) => (
                      <div key={ex.id} className="bg-[#f4efe6] border-2 border-[#1b2032] p-3 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-pixel text-[10px] text-[#4338ca]">
                            {ex.id} · {ex.title.toUpperCase()}
                          </span>
                          {ex.codeRef && (
                            <span className="font-mono text-[10px] text-[#475569]">
                              {ex.codeRef}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#1b2032]">{ex.goal}</p>
                        {ex.command && (
                          <pre className="code-scroll bg-[#161b2e] text-[#6ee7b7] font-mono text-[10px] p-2 overflow-x-auto border border-[#1b2032]">
                            {ex.command}
                          </pre>
                        )}
                        <p className="text-xs font-semibold text-[#065f46]">
                          Takeaway: {ex.takeaway}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {guideTab === 'qa' && (
                  <div className="space-y-2">
                    {lecture.deepGuide.mentorQA.map((item) => (
                      <div key={item.question} className="bg-[#fffdf8] border-2 border-[#1b2032] p-3">
                        <p className="text-xs font-bold text-[#4338ca]">Q: {item.question}</p>
                        <p className="text-xs text-[#1b2032] mt-1 leading-relaxed">A: {item.answer}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Where in the code + GitLab branch + dependencies */}
          <div className="lg:col-span-5 p-4 sm:p-6 bg-[#f4efe6]/70 space-y-5">
            {/* Editable GitLab branch badge */}
            <div className="bg-[#fffdf8] border-2 border-[#1b2032] p-3.5">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor={`branch-input-${lecture.id}`}
                  className="font-pixel text-[10px] text-[#d97706] flex items-center gap-1.5"
                >
                  <GitBranch className="w-3.5 h-3.5" />
                  GITLAB BRANCH
                </label>
                {isCustomBranch && (
                  <button
                    type="button"
                    onClick={() => onBranchChange(lecture.id, lecture.defaultBranch)}
                    className="font-mono text-[10px] text-[#475569] hover:text-[#1b2032] flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset
                  </button>
                )}
              </div>
              <input
                id={`branch-input-${lecture.id}`}
                type="text"
                value={branchValue}
                onChange={(e) => onBranchChange(lecture.id, e.target.value)}
                placeholder={lecture.defaultBranch}
                className="w-full font-mono text-xs bg-[#f4efe6] border-2 border-[#1b2032] px-2.5 py-1.5 text-[#1b2032]"
              />
              <p className="text-[11px] text-[#64748b] mt-1.5">
                {lecture.branchHint} · saved locally
              </p>
            </div>

            {/* Where in the code */}
            <div>
              <h3 className="font-pixel text-xs text-[#1b2032] mb-1">WHERE IN THE CODE</h3>
              <p className="font-mono text-[11px] text-[#475569] mb-2.5">{lecture.whereItLives}</p>

              {lecture.snippets.length > 1 && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {lecture.snippets.map((sn, i) => (
                    <button
                      key={sn.label}
                      type="button"
                      onClick={() => setSnippetIdx(i)}
                      className={`px-2.5 py-1 text-xs font-mono border-2 border-[#1b2032] cursor-pointer ${
                        snippetIdx === i
                          ? 'bg-[#1b2032] text-[#fffdf8]'
                          : 'bg-[#fffdf8] text-[#1b2032] hover:bg-[#e8e0d2]'
                      }`}
                    >
                      {sn.label}
                    </button>
                  ))}
                </div>
              )}

              {activeSnippet && (
                <div>
                  <div className="bg-[#1b2032] text-[#94a3b8] font-mono text-[10px] px-3 py-1.5 flex items-center justify-between border-2 border-[#1b2032] border-b-0">
                    <span>{activeSnippet.filePath}</span>
                    <span className="uppercase text-[#fde68a]">{activeSnippet.language}</span>
                  </div>
                  <pre className="code-scroll bg-[#161b2e] text-[#e2e8f0] font-mono text-[11px] leading-relaxed p-3.5 overflow-x-auto border-2 border-[#1b2032] max-h-64">
                    {activeSnippet.code}
                  </pre>
                </div>
              )}
            </div>

            {/* Dependencies / stack (clean unboxed text per design rules) */}
            <div className="pt-2 border-t-2 border-dashed border-[#cbd5e1]">
              <p className="font-pixel text-[10px] text-[#475569] mb-1">TOOLS & DEPENDENCIES</p>
              <p className="font-mono text-xs text-[#1b2032] font-medium">
                {lecture.dependencies.join('  ·  ')}
              </p>
            </div>
          </div>
        </div>

        {/* Footer prev/next navigation */}
        <div className="bg-[#f4efe6] border-t-2 border-[#1b2032] px-4 sm:px-6 py-2.5 flex items-center justify-between shrink-0">
          <button
            type="button"
            disabled={lecture.id <= 1}
            onClick={() => onNavigate(lecture.id - 1)}
            className="pixel-btn bg-[#fffdf8] px-3 py-1 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Previous
          </button>

          <span className="font-mono text-xs text-[#475569]">
            {lecture.id} / 28
          </span>

          <button
            type="button"
            disabled={lecture.id >= 28}
            onClick={() => onNavigate(lecture.id + 1)}
            className="pixel-btn bg-[#4338ca] text-[#fffdf8] px-3 py-1 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Next Lecture
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
