import { useState } from 'react';
import { GitBranch, Layers, Plus, Trash2 } from 'lucide-react';
import { CapstoneProjectData } from '../types/arch';

interface CapstoneSlotProps {
  capstone: CapstoneProjectData;
  onUpdate: (next: CapstoneProjectData) => void;
}

export function CapstoneSlot({ capstone, onUpdate }: CapstoneSlotProps) {
  const [newMod, setNewMod] = useState('');

  const addModule = () => {
    const trimmed = newMod.trim();
    if (!trimmed) return;
    onUpdate({
      ...capstone,
      modules: [
        ...capstone.modules,
        {
          id: `c_${Date.now()}`,
          label: trimmed,
          branch: `${capstone.branchPrefix}${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
          status: 'planned',
        },
      ],
    });
    setNewMod('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-pixel text-[11px] text-[#0284c7] mb-1">
            PROJECT 02 · PLUG-IN SLOT READY
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1b2032] tracking-tight">
            {capstone.title}
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            {capstone.tagline}
          </p>
        </div>

        <span className="font-mono text-xs text-[#475569]">
          Saved locally in browser · exportable via GitLab Pages modal
        </span>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 pixel-box bg-[#fffdf8] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 border-b-2 border-[#1b2032] pb-3">
            <Layers className="w-5 h-5 text-[#0284c7]" />
            <h2 className="font-pixel text-xs text-[#1b2032]">PROJECT BRIEF</h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block text-xs font-semibold">
              Project Title
              <input
                type="text"
                value={capstone.title}
                onChange={(e) => onUpdate({ ...capstone, title: e.target.value })}
                className="mt-1 w-full border-2 border-[#1b2032] bg-[#f4efe6] px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="block text-xs font-semibold">
              GitLab Branch Prefix
              <input
                type="text"
                value={capstone.branchPrefix}
                onChange={(e) => onUpdate({ ...capstone, branchPrefix: e.target.value })}
                className="mt-1 w-full border-2 border-[#1b2032] bg-[#f4efe6] px-3 py-2 text-xs font-mono font-normal"
              />
            </label>
          </div>

          <label className="block text-xs font-semibold">
            GitLab Repository URL
            <input
              type="text"
              value={capstone.repoUrl}
              onChange={(e) => onUpdate({ ...capstone, repoUrl: e.target.value })}
              className="mt-1 w-full border-2 border-[#1b2032] bg-[#f4efe6] px-3 py-2 text-xs font-mono font-normal"
            />
          </label>

          <label className="block text-xs font-semibold">
            Architecture Notes
            <textarea
              rows={4}
              value={capstone.notes}
              onChange={(e) => onUpdate({ ...capstone, notes: e.target.value })}
              className="mt-1 w-full border-2 border-[#1b2032] bg-[#f4efe6] px-3 py-2 text-sm font-normal"
            />
          </label>

          <div className="pt-2 border-t-2 border-dashed border-[#cbd5e1]">
            <p className="font-pixel text-[10px] text-[#475569] mb-1">PLANNED STACK</p>
            <p className="font-mono text-xs text-[#1b2032]">
              {capstone.plannedStack.join('  ·  ')}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 pixel-box bg-[#e0f2fe] p-5 sm:p-6 space-y-4">
          <h2 className="font-pixel text-xs text-[#0284c7]">PLANNED ARCHITECTURE MODULES</h2>

          <div className="space-y-2.5">
            {capstone.modules.map((mod) => (
              <div key={mod.id} className="bg-[#fffdf8] border-2 border-[#1b2032] p-3 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold text-[#1b2032]">{mod.label}</p>
                  <button
                    type="button"
                    aria-label={`Remove ${mod.label}`}
                    onClick={() =>
                      onUpdate({
                        ...capstone,
                        modules: capstone.modules.filter((m) => m.id !== mod.id),
                      })
                    }
                    className="text-[#dc2626] hover:bg-[#fee2e2] p-0.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <GitBranch className="w-3 h-3 text-[#d97706] shrink-0" />
                  <input
                    type="text"
                    value={mod.branch}
                    onChange={(e) =>
                      onUpdate({
                        ...capstone,
                        modules: capstone.modules.map((m) =>
                          m.id === mod.id ? { ...m, branch: e.target.value } : m
                        ),
                      })
                    }
                    className="flex-1 font-mono text-[11px] bg-[#f4efe6] border border-[#1b2032] px-2 py-0.5"
                  />
                  <select
                    value={mod.status}
                    onChange={(e) =>
                      onUpdate({
                        ...capstone,
                        modules: capstone.modules.map((m) =>
                          m.id === mod.id
                            ? { ...m, status: e.target.value as 'planned' | 'in-progress' | 'done' }
                            : m
                        ),
                      })
                    }
                    className="text-[10px] font-mono border border-[#1b2032] bg-[#fffdf8] px-1.5 py-0.5"
                    aria-label={`Status for ${mod.label}`}
                  >
                    <option value="planned">planned</option>
                    <option value="in-progress">active</option>
                    <option value="done">done</option>
                  </select>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newMod}
              onChange={(e) => setNewMod(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addModule()}
              placeholder="Add capstone module..."
              className="flex-1 border-2 border-[#1b2032] bg-[#fffdf8] px-3 py-1.5 text-xs"
            />
            <button
              type="button"
              onClick={addModule}
              className="pixel-btn bg-[#0284c7] text-[#fffdf8] px-3 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
