import { BookOpen, FolderGit2, Layers, Map, Volume2, VolumeX } from 'lucide-react';

export type ActiveTab = 'world' | 'index' | 'capstone';

interface TopBarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  exploredCount: number;
  totalLectures: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenExport: () => void;
}

export function TopBar({
  activeTab,
  onTabChange,
  exploredCount,
  totalLectures,
  soundEnabled,
  onToggleSound,
  onOpenExport,
}: TopBarProps) {
  const navItems: { id: ActiveTab; label: string; icon: typeof Map }[] = [
    { id: 'world', label: 'World Map', icon: Map },
    { id: 'index', label: 'Lectures (28)', icon: BookOpen },
    { id: 'capstone', label: 'Capstone', icon: Layers },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#fffdf8] border-b-[3px] border-[#1b2032]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onTabChange('world')}
          className="flex items-center gap-2.5 shrink-0 whitespace-nowrap cursor-pointer"
        >
          <span className="w-8 h-8 bg-[#4338ca] border-2 border-[#1b2032] shadow-[2px_2px_0_0_#1b2032] flex items-center justify-center text-[#fffdf8] font-pixel text-xs">
            PX
          </span>
          <span className="font-pixel text-sm sm:text-base tracking-tight text-[#1b2032]">
            PixelArch
          </span>
        </button>

        <nav className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap flex items-center gap-1.5 cursor-pointer border-2 transition-colors ${
                  active
                    ? 'bg-[#1b2032] text-[#fffdf8] border-[#1b2032]'
                    : 'bg-transparent text-[#1b2032] border-transparent hover:border-[#1b2032] hover:bg-[#f4efe6]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <span className="hidden md:inline font-mono text-xs font-semibold text-[#334155] whitespace-nowrap">
            {exploredCount}/{totalLectures} cleared
          </span>

          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="pixel-btn bg-[#f4efe6] p-2 cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-[#64748b]" />}
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="pixel-btn bg-[#4338ca] text-[#fffdf8] px-3 py-1.5 text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 cursor-pointer"
          >
            <FolderGit2 className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">GitLab Pages</span>
          </button>
        </div>
      </div>
    </header>
  );
}
