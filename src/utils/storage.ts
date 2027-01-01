import { CapstoneProjectData, UserState } from '../types/arch';

const STORAGE_KEY = 'pixelarch_xsolla_state_v1';

export const DEFAULT_CAPSTONE: CapstoneProjectData = {
  title: 'Capstone Project',
  tagline: 'Second project slot — ready to map your team architecture, services, and GitLab branches.',
  repoUrl: 'https://gitlab.com/your-group/capstone-project',
  branchPrefix: 'capstone/',
  notes: 'After reviewing Project 1 (Xsolla School Checkout Lab), add your capstone user flow, backend services, and lecture links right here.',
  plannedStack: ['React', 'Go', 'PostgreSQL', 'RabbitMQ', 'Docker', 'GitLab CI'],
  modules: [
    { id: 'c1', label: 'Core API & Data Model', branch: 'capstone/core-api', status: 'planned' },
    { id: 'c2', label: 'Frontend Client Flow', branch: 'capstone/ui-shell', status: 'planned' },
    { id: 'c3', label: 'Async Queue & Webhooks', branch: 'capstone/async-events', status: 'planned' },
    { id: 'c4', label: 'CI/CD, Tests & Observability', branch: 'capstone/deploy-obs', status: 'planned' },
  ],
};

export const DEFAULT_USER_STATE: UserState = {
  branches: {},
  explored: [24],
  capstone: DEFAULT_CAPSTONE,
  soundEnabled: true,
};

export function loadUserState(): UserState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_USER_STATE;
    const parsed = JSON.parse(raw) as Partial<UserState>;
    return {
      branches: parsed.branches && typeof parsed.branches === 'object' ? parsed.branches : {},
      explored: Array.isArray(parsed.explored) ? parsed.explored.filter((n) => typeof n === 'number') : [],
      capstone: parsed.capstone
        ? { ...DEFAULT_CAPSTONE, ...parsed.capstone }
        : DEFAULT_CAPSTONE,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return DEFAULT_USER_STATE;
  }
}

export function saveUserState(state: UserState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
