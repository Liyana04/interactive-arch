import { useEffect, useState } from 'react';
import { ArchitectureWorld } from './components/ArchitectureWorld';
import { CapstoneSlot } from './components/CapstoneSlot';
import { GitLabExportModal } from './components/GitLabExportModal';
import { LectureIndex } from './components/LectureIndex';
import { LectureModal } from './components/LectureModal';
import { ActiveTab, TopBar } from './components/TopBar';
import { LECTURES, getLectureById } from './data/lectures';
import { CapstoneProjectData, StageId, UserState } from './types/arch';
import { playBlip } from './utils/sfx';
import { loadUserState, saveUserState } from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('world');
  const [activeStageId, setActiveStageId] = useState<StageId>('cart');
  const [openLectureId, setOpenLectureId] = useState<number | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [userState, setUserState] = useState<UserState>(() => loadUserState());

  useEffect(() => {
    saveUserState(userState);
  }, [userState]);

  const getBranch = (lectureId: number): string => {
    return userState.branches[lectureId] ?? getLectureById(lectureId).defaultBranch;
  };

  const handleBranchChange = (lectureId: number, branch: string) => {
    setUserState((prev) => ({
      ...prev,
      branches: { ...prev.branches, [lectureId]: branch },
    }));
  };

  const handleToggleExplored = (lectureId: number) => {
    setUserState((prev) => {
      const exists = prev.explored.includes(lectureId);
      playBlip(exists ? 'click' : 'success', prev.soundEnabled);
      return {
        ...prev,
        explored: exists
          ? prev.explored.filter((id) => id !== lectureId)
          : [...prev.explored, lectureId],
      };
    });
  };

  const handleOpenLecture = (lectureId: number) => {
    playBlip('open', userState.soundEnabled);
    setOpenLectureId(lectureId);
  };

  const handleUpdateCapstone = (capstone: CapstoneProjectData) => {
    setUserState((prev) => ({ ...prev, capstone }));
  };

  const handleImportState = (incoming: Partial<UserState>) => {
    setUserState((prev) => ({
      branches: incoming.branches ? { ...prev.branches, ...incoming.branches } : prev.branches,
      explored: Array.isArray(incoming.explored)
        ? Array.from(new Set([...prev.explored, ...incoming.explored]))
        : prev.explored,
      capstone: incoming.capstone ? { ...prev.capstone, ...incoming.capstone } : prev.capstone,
      soundEnabled: typeof incoming.soundEnabled === 'boolean' ? incoming.soundEnabled : prev.soundEnabled,
    }));
  };

  const activeLecture = openLectureId ? getLectureById(openLectureId) : null;

  return (
    <div className="min-h-screen pixel-grid-bg flex flex-col">
      <TopBar
        activeTab={activeTab}
        onTabChange={(tab) => {
          playBlip('click', userState.soundEnabled);
          setActiveTab(tab);
        }}
        exploredCount={userState.explored.length}
        totalLectures={LECTURES.length}
        soundEnabled={userState.soundEnabled}
        onToggleSound={() =>
          setUserState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
        }
        onOpenExport={() => {
          playBlip('open', userState.soundEnabled);
          setExportOpen(true);
        }}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'world' && (
          <ArchitectureWorld
            activeStageId={activeStageId}
            onSelectStage={setActiveStageId}
            onOpenLecture={handleOpenLecture}
            exploredIds={userState.explored}
            getBranch={getBranch}
            onHoverSound={() => playBlip('hover', userState.soundEnabled)}
            onClickSound={() => playBlip('click', userState.soundEnabled)}
          />
        )}

        {activeTab === 'index' && (
          <LectureIndex
            exploredIds={userState.explored}
            getBranch={getBranch}
            onBranchChange={handleBranchChange}
            onOpenLecture={handleOpenLecture}
          />
        )}

        {activeTab === 'capstone' && (
          <CapstoneSlot
            capstone={userState.capstone}
            onUpdate={handleUpdateCapstone}
          />
        )}
      </main>

      <footer className="border-t-2 border-[#1b2032] bg-[#fffdf8] py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#475569] font-mono">
          <span>PixelArch Lab · Project 1 (28 Xsolla School Lectures) + Project 2 (Capstone Slot)</span>
          <span>Static React + Vite · Ready for GitHub Pages & GitLab Pages</span>
        </div>
      </footer>

      <LectureModal
        lecture={activeLecture}
        branchValue={activeLecture ? getBranch(activeLecture.id) : ''}
        isExplored={activeLecture ? userState.explored.includes(activeLecture.id) : false}
        onClose={() => setOpenLectureId(null)}
        onBranchChange={handleBranchChange}
        onToggleExplored={handleToggleExplored}
        onNavigate={(id) => {
          playBlip('click', userState.soundEnabled);
          setOpenLectureId(id);
        }}
        onSound={(kind) => playBlip(kind, userState.soundEnabled)}
      />

      <GitLabExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        userState={userState}
        onImportState={handleImportState}
      />
    </div>
  );
}
