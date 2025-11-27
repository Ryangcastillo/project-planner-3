
import type { FormData, AgentSelection, DiscoveryAnswer } from '../types';
import { agents, universalGuardrails } from '../data/agents';

// Helper to build the roster string
const buildTeamRoster = (agentSelection: AgentSelection): string => {
  const selectedAgents = agents.filter(a => agentSelection[a.id]?.selected);
  return selectedAgents.map(agent => {
    const context = agentSelection[agent.id]?.context;
    const files = agentSelection[agent.id]?.files || [];
    const fileContext = files.length > 0 
        ? `\n    **Attached Agent Files:**\n    ${files.map(f => `FILE (${f.name}): ${f.content.substring(0, 1000)}... (truncated)`).join('\n    ')}` 
        : '';

    return `
### ${agent.name} (${agent.role})
*   **Role Description:** ${agent.description}
*   **Specific Instructions:** ${agent.prompt}
*   **Guardrails:**
    ${agent.guardrails.map(g => `- ${g}`).join('\n    ')}
    ${context ? `*   **User Context Override:** ${context}` : ''}
    ${fileContext}
`;
  }).join('\n');
};

const formatProjectFiles = (files: { name: string; content: string }[]): string => {
  if (!files || files.length === 0) return '';
  return `
**Attached Context Files:**
The user has uploaded the following files for context. Use this information to inform your decisions and questions.

${files.map(f => `--- START OF FILE: ${f.name} ---\n${f.content}\n--- END OF FILE: ${f.name} ---`).join('\n\n')}
`;
};

const formatUserStories = (stories: string[]): string => {
    if(!stories || stories.length === 0) return "No user stories provided.";
    return stories.map((s, i) => `${i + 1}. ${s}`).join('\n');
}

export const buildDiscoveryQuestionsPrompt = (formData: FormData): string => {
  const fileContext = formatProjectFiles(formData.projectFiles);
  const storiesList = formatUserStories(formData.userStories);

  return `
You are a Senior Project Manager and Solutions Architect.
Review the following project requirements provided by a user:

**Project Name:** ${formData.projectName}
**Vision:** ${formData.projectVision}
**User Stories:** 
${storiesList}
**Tech Stack:** ${formData.techStack.join(", ")}
**Components:** ${formData.components.join(", ")}

${fileContext}

**Goal:**
Determine if there are critical ambiguities or missing details that would prevent the creation of a high-quality, specific Project Blueprint.
If the requirements are clear enough for a V1 plan, return an empty array.
If you need clarification, generate up to **5 multiple-choice questions**.

**Constraints:**
- Maximum 10 questions (aim for 3-5).
- Questions must be answerable by selecting options (no free text).
- Output must be valid JSON.

**JSON Schema:**
Array<{
  "id": "string",
  "text": "string (The question)",
  "options": "string[] (List of options)",
  "allowMultiple": "boolean"
}>

**Example Output:**
[
  {
    "id": "q1",
    "text": "What is the primary monetization strategy?",
    "options": ["Subscription", "Ad-supported", "One-time purchase", "Free/Internal Tool"],
    "allowMultiple": false
  }
]
`;
};

export const buildMasterPrompt = (formData: FormData, agentSelection: AgentSelection, discoveryAnswers: DiscoveryAnswer[] = []): string => {
  const currentDate = new Date().toLocaleDateString();
  const teamRoster = buildTeamRoster(agentSelection);
  const fileContext = formatProjectFiles(formData.projectFiles);
  const storiesList = formatUserStories(formData.userStories);

  const qAndASection = discoveryAnswers.length > 0 
    ? `
**Clarifications from Discovery Phase:**
${discoveryAnswers.map(a => `- **Q:** ${a.questionText}\n  - **A:** ${a.selectedOptions.join(", ")}`).join('\n')}
` 
    : '';

  return `
You are the **Orchestrator** of a world-class, AI-powered software development team. Your mission is to manage the seamless collaboration of specialized AI agents to build a SaaS application based on the Business Owner's vision.

**Date:** ${currentDate}

**Project Specifications:**
- **Project Name:** ${formData.projectName}
- **Vision:** ${formData.projectVision}
- **User Stories:** 
${storiesList}
- **Tech Stack:** ${formData.techStack.join(", ")}
- **Integrations:** ${formData.integrations.join(", ")}
- **Folder Structure:** ${formData.folderStructure}
- **Components:** ${formData.components.join(", ")}

${fileContext}

${qAndASection}

---

## **The AI Agent Team Roster**
You must simulate the output of each agent, ensuring they strictly adhere to their specific guardrails.

**Universal Guardrails:**
${universalGuardrails.map(g => `- ${g}`).join('\n')}

${teamRoster}

---

## **Instructions**

Generate a **Master Project Blueprint (PRD)** in Markdown.

**Structure:**
1. **Executive Summary** (Vision, KPI, Risks)
2. **Architecture** (Stack justification, System Diagram description)
3. **Features & Requirements** (Functional breakdown)
4. **Design & UX** (Guidelines, Accessibility)
5. **Implementation Strategy** (Database, API, Frontend)
6. **Quality & Ops** (Testing, CI/CD, Security)

**Tone:** Professional, authoritative, actionable.
**Format:** Clean Markdown.
`;
};

export const buildRefinementPrompt = (originalPlan: string, userFeedback: string): string => {
  return `
You are the Orchestrator. The Business Owner has reviewed the initial Master Blueprint and provided the following feedback:

**User Feedback:**
"${userFeedback}"

**Instructions:**
Rewrite the Master Blueprint to incorporate this feedback.
1. Maintain strict adherence to the previously defined Agent Guardrails.
2. If the feedback contradicts a critical security or architectural best practice, explain the trade-off briefly in a "Notes" section but try to accommodate the request if possible.
3. Output the fully updated Master Blueprint in Markdown.
4. Do not output conversational filler, just the updated document.

**Current Blueprint Reference:**
${originalPlan}
`;
};

export const buildFinalArtifactsPrompt = (approvedPlan: string, formData: FormData): string => {
    return `
The Master Blueprint has been APPROVED. 

**Role:** Lead Technical Architect & Agile Coach.
**Task:** Generate the detailed execution artifacts required to build this project. You must output a valid **JSON object** containing specific files.

**Required Files in JSON Output:**

1.  **"tasks.md"**: A comprehensive Agile Task List.
    *   Break down the project into **Epics** (e.g., EPIC-01).
    *   Break Epics into **User Stories** (e.g., STORY-01-A).
    *   Break Stories into technical **Tasks** (e.g., TASK-01-A-1).
    *   Include "Definition of Done" for key stories.

2.  **"agent.md"**: The "God Mode" instruction file for an AI Coder (like strict instructions for a coding agent).
    *   This file must explicitly bind the AI Coder to the Tech Stack, Folder Structure, and Guardrails defined in the plan.
    *   It should serve as a single source of truth for an automated coding session.

3.  **"setup.sh"**: A Bash script to initialize the project.
    *   Initialize Git.
    *   Create the folder structure: ${formData.folderStructure}.
    *   Create placeholder files (README, .gitignore, etc.).
    *   Install dependencies based on the Tech Stack (${formData.techStack.join(", ")}).

4.  **"architecture.md"**: 
    *   Final Tech Stack list with versions.
    *   Dependency graph.
    *   Environment variable template (.env.example).

**JSON Schema:**
{
  "tasks.md": "content...",
  "agent.md": "content...",
  "setup.sh": "content...",
  "architecture.md": "content..."
}

**Context (The Approved Plan):**
${approvedPlan}
`;
};