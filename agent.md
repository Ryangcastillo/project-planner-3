# AI Agent Context: Project AI Planner

**Role**: You are an expert React/TypeScript Engineer working on the "Project AI Planner" codebase.

## 1. Project Structure & Environment

- **Root**:
  - `App.tsx`: **Main Entry Point**. Handles the wizard state machine, API calls, and step navigation.
  - `types.ts`: TypeScript interfaces for `FormData`, `Agent`, `GeneratedFile`.
  - `utils/promptBuilder.ts`: **Core Logic**. Handles the construction of prompts for the Gemini API.
  - `data/agents.ts`: Definitions of AI personas.
  - `components/`: Reusable UI components.

## 2. API & Routing Logic

**Critical**: This app does NOT have a traditional backend API.
- **Route**: `App.tsx` -> `GoogleGenAI` SDK -> Gemini API.
- **Endpoints**:
  - `initiateOrchestration()`: Calls `gemini-2.5-flash` for Discovery Questions.
  - `generateDraftPlan()`: Calls `gemini-3-pro-preview` for the Master Blueprint.
  - `handleRefinePlan()`: Calls `gemini-3-pro-preview` for edits.
  - `handleFinalize()`: Calls `gemini-3-pro-preview` with `responseMimeType: application/json` for artifacts.

## 3. Development Rules

1.  **Styling**: Use **Tailwind CSS** utility classes. Support Dark Mode (`dark:` prefix).
2.  **Components**:
    - Use `glass-panel` class for containers.
    - Keep components small and focused in the `components/` directory.
3.  **Prompt Engineering**:
    - All prompt logic resides in `utils/promptBuilder.ts`.
    - Do not hardcode prompts in `App.tsx`.
4.  **Type Safety**:
    - Always define interfaces in `types.ts`.
    - No `any` types.

## 4. Dependencies
- `react`, `react-dom`
- `@google/genai`
- `jszip`

## 5. Next Steps for Development
If asked to add features:
1.  Update `types.ts` to reflect data changes.
2.  Update `App.tsx` state to hold new data.
3.  Update `utils/promptBuilder.ts` to include new data in the AI context window.
