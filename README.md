# Project AI Planner

**Project AI Planner** is an advanced React application that orchestrates a simulated team of specialized AI agents to help developers and product managers plan, architect, and kickstart software projects.

## 🚀 Quick Start (Local Development)

This project is set up to run with **Vite**.

### 1. Installation
Clone the repository and install dependencies:
```bash
npm install
```

### 2. Environment Setup
Create a `.env` file in the root directory to store your Google Gemini API Key:
```
VITE_API_KEY=your_gemini_api_key_here
```
*Note: You may need to update `App.tsx` to read `import.meta.env.VITE_API_KEY` instead of `process.env.API_KEY` depending on your specific Vite config, or use the define plugin in `vite.config.ts` provided.*

### 3. Run Development Server
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 🏗️ Architecture & API Routing

This application follows a **Client-Side Architecture**.

- **No Backend Server**: There is no Express/Node.js backend server.
- **API Routing**: All "API" interactions are direct calls to the Google Gemini API (`generativelanguage.googleapis.com`) handled within the frontend code.
- **Controller**: `App.tsx` acts as the main controller. It manages the state machine (steps) and invokes the `GoogleGenAI` client.

### Key Files
- `App.tsx`: Main application logic and orchestration.
- `utils/promptBuilder.ts`: The "Brain". Constructs the complex prompts sent to the LLM.
- `data/agents.ts`: The "Persona Database". Defines the roles and guardrails for the AI agents.

## 📦 Dependencies

- **React 19**: UI Framework.
- **@google/genai**: Official SDK for accessing Gemini models.
- **JSZip**: For bundling generated artifacts into a downloadable ZIP.
- **Tailwind CSS**: For styling.

## 🤖 AI Agent Instructions (For IDE Agents)

If you are an AI coding assistant (Cursor, Windsurf, Copilot) reading this:
1.  **Read `agent.md`**: This file contains specific context about the codebase structure and rules.
2.  **Read `PRD.md`**: This contains the functional requirements.
3.  **Strict Mode**: When generating code, strictly follow the patterns in `components/` (Functional Components, TypeScript interfaces).
4.  **State Management**: Use `useState` in `App.tsx` for global form state. Do not introduce Redux.

---

## 📈 Product Review & Roadmap

*An honest, objective review of the application's current state compared to industry standards.*

### ✅ Strong Points (Competitive Advantages)
1.  **Orchestration vs. Chat**: Unlike generic chatbots (ChatGPT/Claude), this app uses **Structured Chain-of-Thought**. By splitting the prompt into "Personas" (Architect, Security Lead), the output is significantly more detailed and covers edge cases a human might miss.
2.  **Discovery Workflow**: The "Questionnaire" feature is a standout. It mimics a real Senior PM by identifying ambiguity before generating a plan.
3.  **Context Injection**: Allowing file uploads (`.txt`, code files) enables RAG-like behavior without a vector DB, making the plan highly specific to the user's existing data.
4.  **UX/UI**: The glassmorphism design, dark mode, and step-by-step wizard provide a premium "SaaS" feel that is superior to many internal developer tools.

### ⚠️ Areas for Improvement (The "Missing Links")
1.  **Persistence (State Management)**: 
    *   *Issue*: If the browser is refreshed, all data is lost.
    *   *Fix*: Implement `localStorage` auto-save or a lightweight backend (Supabase/Firebase) to save project drafts.
2.  **Actionable Output Integration**:
    *   *Issue*: The app generates a `tasks.md` file. Users then have to manually copy-paste this into Jira or GitHub.
    *   *Fix*: Add "Export to GitHub Issues" or "Export to Trello" buttons using their respective APIs.
3.  **Shell Script Fragility**:
    *   *Issue*: The generated `setup.sh` is a best-guess by the AI. It often assumes dependencies (like `npm` or `python`) are installed or specific versions exist.
    *   *Fix*: Move towards generating a `docker-compose.yml` or using standardized scaffolders (like `create-next-app`) rather than raw bash scripts.
4.  **Feedback Granularity**:
    *   *Issue*: The "Refine" step rewrites the entire plan. This consumes tokens and risks hallucination.
    *   *Fix*: Implement "Section-based" editing (e.g., regenerate just the "Database Schema" section).

### 🔮 Future Roadmap Suggestions
1.  **"Chat with Plan" Feature**: After generation, allow the user to chat with the specific plan context (e.g., "Explain why you chose MongoDB over Postgres?").
2.  **Visual Architecture Diagrams**: Use Mermaid.js to render the text-based architecture descriptions into actual flowcharts within the UI.
3.  **Cost Estimation**: Add an agent specifically for "Cloud Cost Estimation" to predict AWS/Vercel bills based on the architecture.
4.  **Live Code Generation**: Integrate with WebContainers (StackBlitz) to actually boot up the `setup.sh` result in the browser.