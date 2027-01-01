export type StageId =
  | 'dev'
  | 'cicd'
  | 'login'
  | 'store'
  | 'cart'
  | 'checkout'
  | 'outcome'
  | 'observability';

export type LecturePhase =
  | 'Dev & API'
  | 'Frontend & UX'
  | 'QA & Perf'
  | 'Deploy & Security'
  | 'Products'
  | 'Distributed & Async'
  | 'Observability & Resilience'
  | 'AI & Analytics';

export type SimulationKind =
  | 'webhook'
  | 'idempotency'
  | 'queue'
  | 'circuit'
  | 'cicd'
  | 'datadog'
  | 'payment'
  | 'auth'
  | 'visualdiff'
  | 'analytics'
  | 'api'
  | 'ai';

export type BubbleAnimKind =
  | 'webhook'
  | 'queue'
  | 'scanner'
  | 'jwt'
  | 'trace'
  | 'circuit'
  | 'idemp'
  | 'diff'
  | 'funnel'
  | 'payment';

export interface CodeSnippet {
  label: string;
  language: string;
  filePath: string;
  code: string;
}

export interface LectureItem {
  id: number;
  title: string;
  shortTitle: string;
  phase: LecturePhase;
  stageId: StageId;
  secondaryStages?: StageId[];
  defaultBranch: string;
  branchHint: string;
  summary: string;
  keyPoints: string[];
  whereItLives: string;
  dependencies: string[];
  simulation: SimulationKind;
  bubbleAnim: BubbleAnimKind;
  bubbleTitle: string;
  bubbleCaption: string;
  snippets: CodeSnippet[];
  metricsNote?: string;
}

export interface ArchitectureStage {
  id: StageId;
  index: number;
  label: string;
  shortLabel: string;
  urlBar: string;
  summary: string;
  primaryLectureId: number;
  accent: string;
}

export interface CapstoneProjectData {
  title: string;
  tagline: string;
  repoUrl: string;
  branchPrefix: string;
  notes: string;
  plannedStack: string[];
  modules: { id: string; label: string; branch: string; status: 'planned' | 'in-progress' | 'done' }[];
}

export interface UserState {
  branches: Record<number, string>;
  explored: number[];
  capstone: CapstoneProjectData;
  soundEnabled: boolean;
}
