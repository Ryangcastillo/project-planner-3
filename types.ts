
export interface FormData {
  projectName: string;
  projectVision: string;
  userStories: string[];
  techStack: string[];
  integrations: string[];
  folderStructure: string;
  components: string[];
  pullRequestTemplate: string;
  issueTemplate: string;
  contributingGuide: string;
  projectFiles: { name: string; content: string }[];
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  roleDescription: string;
  description: string;
  prompt: string;
  guardrails: string[];
  category: 'Strategy' | 'Design' | 'Engineering' | 'Quality & Ops' | 'Growth';
}

export interface AgentSelection {
  [agentId: string]: {
    selected: boolean;
    context: string;
    files: { name: string; content: string }[];
  };
}

export interface GeneratedFile {
  name: string;
  content: string;
  language: 'markdown' | 'json' | 'bash' | 'text';
}

export interface DiscoveryQuestion {
  id: string;
  text: string;
  options: string[];
  allowMultiple: boolean;
}

export interface DiscoveryAnswer {
  questionId: string;
  questionText: string;
  selectedOptions: string[];
}