import { useState } from 'react';
import { CheckCircle2, GitBranch, Search } from 'lucide-react';
import { LECTURES, LECTURE_PHASES } from '../data/lectures';
import { LecturePhase } from '../types/arch';

interface LectureIndexProps {
  exploredIds: number[];
  getBranch: (lectureId: number) => string;
  onBranchChange: (lectureId: number, branch: string) => void;
  onOpenLecture: (lectureId: number) => void;
}

export function LectureIndex({
  exploredIds,
  getBranch,
  onBranchChange,
  onOpenLecture,
}: LectureIndexProps) {
  const [query, setQuery] = useState('');
  const [phaseFilter, setPhaseFilter] = useState<'ALL' | LecturePhase>('ALL');

  const filtered = LECTURES.filter((l) => {
    if (phaseFilter !== 'ALL' && l.phase !== phaseFilter) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      l.title.toLowerCase().includes(q) ||
      l.shortTitle.toLowerCase().includes(q) ||
      l.phase.toLowerCase().includes(q) ||
      l.dependencies.some((d) => d.toLowerCase().includes(q)) ||
      getBranch(l.id).toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-pixel text-[11px] text-[#4338ca] mb-1">
            ALL 28 LECTURES · EDITABLE GITLAB BRANCHES
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1b2032] tracking-tight">
            Lecture Directory & Branch Tracker
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            Search by topic, tool, or branch. Click any lecture to launch its interactive simulation, or edit your GitLab branch right inline.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter lectures, tools, branches..."
            className="w-full border-2 border-[#1b2032] bg-[#fffdf8] pl-9 pr-3 py-2 text-xs font-mono"
          />
        </div>
      </div>

      {/* Phase filter bar */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setPhaseFilter('ALL')}
          className={`px-3 py-1 text-xs font-semibold border-2 border-[#1b2032] cursor-pointer ${
            phaseFilter === 'ALL' ? 'bg-[#1b2032] text-[#fffdf8]' : 'bg-[#fffdf8] hover:bg-[#fef3c7]'
          }`}
        >
          All (28)
        </button>
        {LECTURE_PHASES.map((phase) => {
          const count = LECTURES.filter((l) => l.phase === phase).length;
          const active = phaseFilter === phase;
          return (
            <button
              key={phase}
              type="button"
              onClick={() => setPhaseFilter(phase)}
              className={`px-3 py-1 text-xs font-semibold border-2 border-[#1b2032] cursor-pointer ${
                active ? 'bg-[#4338ca] text-[#fffdf8]' : 'bg-[#fffdf8] hover:bg-[#fef3c7]'
              }`}
            >
              {phase} ({count})
            </button>
          );
        })}
      </div>

      {/* Lecture cards grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((lec) => {
          const cleared = exploredIds.includes(lec.id);
          return (
            <article
              key={lec.id}
              className="pixel-box-sm bg-[#fffdf8] p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-pixel text-[10px] text-[#4338ca]">
                    L{String(lec.id).padStart(2, '0')} · {lec.phase}
                  </span>
                  {cleared && (
                    <span className="flex items-center gap-1 text-[10px] font-mono font-bold text-[#059669]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      CLEARED
                    </span>
                  )}
                </div>

                <h2 className="text-sm font-bold text-[#1b2032] leading-snug">
                  {lec.title}
                </h2>
                <p className="text-xs text-[#475569] mt-1.5 line-clamp-2">
                  {lec.summary}
                </p>
                <p className="font-mono text-[10px] text-[#64748b] mt-2 truncate">
                  {lec.dependencies.join(' · ')}
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t-2 border-dashed border-[#e2e8f0]">
                <div className="flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-[#d97706] shrink-0" />
                  <input
                    type="text"
                    value={getBranch(lec.id)}
                    onChange={(e) => onBranchChange(lec.id, e.target.value)}
                    aria-label={`GitLab branch for lecture ${lec.id}`}
                    className="w-full font-mono text-[11px] bg-[#f4efe6] border border-[#1b2032] px-2 py-1 text-[#1b2032]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onOpenLecture(lec.id)}
                  className="pixel-btn w-full bg-[#1b2032] text-[#fffdf8] py-1.5 text-xs font-semibold hover:bg-[#4338ca] cursor-pointer"
                >
                  Open Simulation (80%) →
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="border-2 border-dashed border-[#1b2032] bg-[#fffdf8] p-10 text-center">
          <p className="font-pixel text-xs text-[#475569]">No lectures matched "{query}"</p>
        </div>
      )}
    </div>
  );
}
