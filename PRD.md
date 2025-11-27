# Project Requirements Document (PRD): Project AI Planner

## 1. Executive Summary
**Project AI Planner** is a web-based "Wizard" that replaces the blank page problem in software development. It uses a chain-of-thought orchestration model to simulate a full software development agency. The goal is to allow a single developer or PM to generate the output of a 2-week discovery phase in minutes.

## 2. User Flow & Functional Requirements

### 2.1 Landing & Onboarding
- **Requirement**: A high-impact landing page explaining the value proposition.
- **Action**: "Start New Project" button transitions user to the main app wizard.

### 2.2 Phase 1: Discovery Strategy
- **Inputs**: Project Name, Vision Statement (Textarea), User Stories (Dynamic Array).
- **Context Injection**:
  - **File Upload**: Users must be able to upload `.txt`, `.md`, `.json`, or code files.
  - **Parsing**: The app reads file content into memory to pass to the LLM context window.

### 2.3 Phase 2: Technical Architecture
- **Inputs**:
  - Tech Stack (Multi-select: React, Node, etc.).
  - Integrations (Multi-select: Stripe, Auth0, etc.).
  - Folder Structure (Dropdown: Monorepo, Clean Arch, etc.).
  - Templates: Pre-defined options for PR templates, Issue templates, etc.

### 2.4 Phase 3: AI Team Assembly
- **Concept**: Users "hire" agents.
- **UI**: List of available agents (Business Analyst, Architect, Security Lead, etc.).
- **Configuration**:
  - **Toggle**: Enable/Disable agent.
  - **Context Override**: Specific instructions for that agent (e.g., tell the Architect "Use Serverless").
  - **Agent-Specific Files**: Upload architecture diagrams or legacy code specifically for the Architect agent.

### 2.5 Phase 4: Orchestration (The "Black Box")
- **Step A: Analysis**: The AI (`gemini-2.5-flash`) reviews inputs.
- **Step B: Questionnaire (Conditional)**:
  - If requirements are vague, the AI generates up to 5 multiple-choice questions.
  - User answers questions via a UI overlay.
- **Step C: Drafting**: The AI (`gemini-3-pro-preview`) synthesizes all inputs, files, and answers into a Master Blueprint.

### 2.6 Phase 5: Review & Refine
- **Preview**: User sees the generated Markdown plan.
- **Feedback Loop**: User types changes (e.g., "Remove Kubernetes, use Vercel").
- **Regeneration**: AI updates the specific sections of the plan while maintaining guardrails.

### 2.7 Phase 6: Artifact Generation
- **Output**: The system generates a structured JSON object containing:
  1.  `project_plan.md`: The approved blueprint.
  2.  `tasks.md`: Agile breakdown (Epics -> Stories -> Tasks).
  3.  `agent.md`: "God Mode" prompt for coding agents.
  4.  `setup.sh`: Bash script for repo initialization.
  5.  `architecture.md`: Technical documentation.
- **Delivery**: User downloads a `.zip` file generated client-side.

## 3. Technical Architecture

### 3.1 Frontend
- **Framework**: React 19.
- **State Management**: `useState` (Complex wizard state).
- **Styling**: Tailwind CSS with custom animations and glassmorphism utilities.
- **Icons**: Custom SVG components.

### 3.2 AI Integration
- **SDK**: `@google/genai`.
- **Prompt Engineering**:
  - `utils/promptBuilder.ts` handles the construction of massive context windows.
  - **Guardrails**: Hardcoded rules injected into system prompts to prevent hallucinations or bad practices.
