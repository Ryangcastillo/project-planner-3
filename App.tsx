
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import type { FormData, AgentSelection, GeneratedFile, DiscoveryQuestion, DiscoveryAnswer } from './types';
import { agents } from './data/agents';
import { techStackOptions, integrationOptions, folderStructureOptions, componentOptions, prTemplateOptions, issueTemplateOptions, contributingGuideOptions } from './constants';
import { templates } from './templates';
import { buildMasterPrompt, buildRefinementPrompt, buildFinalArtifactsPrompt, buildDiscoveryQuestionsPrompt } from './utils/promptBuilder';
import FormFieldset from './components/FormFieldset';
import Input from './components/Input';
import Textarea from './components/Textarea';
import Select from './components/Select';
import MultiSelect from './components/MultiSelect';
import Button from './components/Button';
import PreviewModal from './components/PreviewModal';
import ThemeToggle from './components/ThemeToggle';
import Stepper from './components/Stepper';
import AgentSelector from './components/AgentSelector';
import Questionnaire from './components/Questionnaire';
import LandingPage from './components/LandingPage';
import FileUpload from './components/FileUpload';
import SparklesIcon from './components/icons/SparklesIcon';
import ChevronRightIcon from './components/icons/ChevronRightIcon';
import ChevronLeftIcon from './components/icons/ChevronLeftIcon';
import SpinnerIcon from './components/icons/SpinnerIcon';
import XIcon from './components/icons/XIcon';

type FormErrors = Partial<Record<keyof FormData, string>>;
type Theme = 'light' | 'dark';

// Added "Review" step
const STEPS = ["Discovery", "Architecture", "AI Team", "Review", "Generate"];

export default function App() {
  const initialFormData: FormData = {
    projectName: "",
    projectVision: "",
    userStories: [""],
    techStack: [],
    integrations: [],
    folderStructure: "",
    components: [],
    pullRequestTemplate: "",
    issueTemplate: "",
    contributingGuide: "",
    projectFiles: [],
  };

  const [formData, setFormData] = useState<FormData>(initialFormData);

  const [agentSelection, setAgentSelection] = useState<AgentSelection>(
    agents.reduce((acc, agent) => ({
      ...acc,
      [agent.id]: { selected: true, context: "", files: [] }
    }), {})
  );

  const [showLanding, setShowLanding] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // State for the Draft Plan (Step 4)
  const [draftPlan, setDraftPlan] = useState('');
  const [userFeedback, setUserFeedback] = useState('');
  const [isRefining, setIsRefining] = useState(false);
  const [isOrchestrating, setIsOrchestrating] = useState(false);
  
  // State for Discovery Questions (Pre-Orchestration)
  const [discoveryQuestions, setDiscoveryQuestions] = useState<DiscoveryQuestion[]>([]);
  const [discoveryAnswers, setDiscoveryAnswers] = useState<DiscoveryAnswer[]>([]);
  const [showQuestionnaire, setShowQuestionnaire] = useState(false);

  // State for Final Artifacts (Step 5)
  const [finalArtifacts, setFinalArtifacts] = useState<GeneratedFile[]>([]);
  const [isGeneratingFinal, setIsGeneratingFinal] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
        const savedTheme = localStorage.getItem('theme') as Theme;
        return savedTheme || 'dark';
    }
    return 'dark';
  });

  // Ref for auto-scrolling to feedback section
  const feedbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);
  
  const handleChange = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };
  
  const handleUserStoryChange = (index: number, value: string) => {
    const newStories = [...formData.userStories];
    newStories[index] = value;
    handleChange('userStories', newStories);
  };

  const addUserStory = () => {
    handleChange('userStories', [...formData.userStories, ""]);
  };

  const removeUserStory = (index: number) => {
    const newStories = formData.userStories.filter((_, i) => i !== index);
    handleChange('userStories', newStories.length ? newStories : [""]);
  };

  const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const templateName = e.target.value;
    const selectedTemplate = templates.find(t => t.name === templateName);
    
    const isDirty = Object.values(formData).some(val => 
      Array.isArray(val) ? val.length > 0 && val[0] !== "" : val !== ""
    );

    if (isDirty && templateName !== "") {
      const confirmChange = window.confirm("Loading a new template will overwrite your current progress. Continue?");
      if (!confirmChange) {
        e.target.value = ""; 
        return;
      }
    }

    if (selectedTemplate) {
      setFormData({ ...selectedTemplate.data, projectFiles: formData.projectFiles }); // Keep files
      setErrors({});
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: FormErrors = {};
    let isValid = true;

    if (step === 0) {
      if (!formData.projectName) { newErrors.projectName = "Project Name is required."; isValid = false; }
      if (!formData.projectVision) { newErrors.projectVision = "Project Vision is required."; isValid = false; }
    }
    
    if (step === 1) {
      if (formData.userStories.length === 0 || formData.userStories.every(s => !s.trim())) { 
          // Set error on the first one or general error
          // We'll just set it on the field name for now, though it's an array
          // A customized UI handling for array errors would be better but simple logic here:
          newErrors.userStories = "At least one user story is required."; 
          isValid = false; 
      }
      if (!formData.folderStructure) { newErrors.folderStructure = "Folder Structure is required."; isValid = false; }
      if (!formData.pullRequestTemplate) { newErrors.pullRequestTemplate = "Required."; isValid = false; }
      if (!formData.issueTemplate) { newErrors.issueTemplate = "Required."; isValid = false; }
      if (!formData.contributingGuide) { newErrors.contributingGuide = "Required."; isValid = false; }
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleNext = async () => {
    if (validateStep(currentStep)) {
      // If moving from Team (Step 2) to Review (Step 3), initiate Discovery flow
      if (currentStep === 2 && !draftPlan) {
        await initiateOrchestration();
      } else {
        setCurrentStep(prev => Math.min(prev + 1, STEPS.length - 1));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleBack = () => {
    // If we are in Questionnaire mode, go back to Agent Selection
    if (showQuestionnaire) {
        setShowQuestionnaire(false);
        setIsOrchestrating(false);
        return;
    }
    setCurrentStep(prev => Math.max(prev - 1, 0));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetProject = () => {
    setFormData(initialFormData);
    setAgentSelection(agents.reduce((acc, agent) => ({
      ...acc,
      [agent.id]: { selected: true, context: "", files: [] }
    }), {}));
    setCurrentStep(0);
    setDraftPlan('');
    setUserFeedback('');
    setFinalArtifacts([]);
    setIsModalOpen(false);
    setShowQuestionnaire(false);
    setDiscoveryQuestions([]);
    setDiscoveryAnswers([]);
    setShowLanding(true); // Go back to landing
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- AI Operations ---

  const initiateOrchestration = async () => {
      setIsOrchestrating(true);
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        // 1. Ask AI if discovery questions are needed
        const questionsPrompt = buildDiscoveryQuestionsPrompt(formData);
        const questionsResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash', // Use flash for speed
            contents: questionsPrompt,
            config: { responseMimeType: 'application/json' }
        });

        const questionsJson = JSON.parse(questionsResponse.text || "[]");
        
        if (Array.isArray(questionsJson) && questionsJson.length > 0) {
            setDiscoveryQuestions(questionsJson);
            setShowQuestionnaire(true);
            setIsOrchestrating(false); // Stop "loading", show UI
        } else {
            // No questions needed, proceed directly
            await generateDraftPlan([]);
        }

      } catch (error) {
          console.error("Discovery Phase Failed:", error);
          // Fallback: Proceed without questions if API fails
          await generateDraftPlan([]);
      }
  };

  const handleQuestionnaireSubmit = async (answers: DiscoveryAnswer[]) => {
      setDiscoveryAnswers(answers);
      await generateDraftPlan(answers);
  };

  const generateDraftPlan = async (answers: DiscoveryAnswer[]) => {
    setIsOrchestrating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = buildMasterPrompt(formData, agentSelection, answers);
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
      });
      setDraftPlan(response.text || "Error generating draft.");
      setShowQuestionnaire(false);
      setCurrentStep(3); // Move to Review
    } catch (error) {
      console.error("Draft Generation Failed:", error);
      alert("Failed to generate draft. Please try again.");
    } finally {
      setIsOrchestrating(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleRefinePlan = async () => {
    if (!userFeedback.trim()) return;
    setIsRefining(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = buildRefinementPrompt(draftPlan, userFeedback);
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
      });
      setDraftPlan(response.text || "Error refining plan.");
      setUserFeedback(""); // Clear feedback after success
    } catch (error) {
      console.error("Refinement Failed:", error);
      alert("Failed to refine plan.");
    } finally {
      setIsRefining(false);
    }
  };

  const handleFinalize = async () => {
    setIsGeneratingFinal(true);
    setCurrentStep(4); // Move to Generate Step visual
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = buildFinalArtifactsPrompt(draftPlan, formData);
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      const jsonStr = response.text || "{}";
      const parsed = JSON.parse(jsonStr);
      
      const files: GeneratedFile[] = [
        { name: 'project_plan.md', content: draftPlan, language: 'markdown' },
        { name: 'tasks.md', content: parsed['tasks.md'] || '# Tasks', language: 'markdown' },
        { name: 'agent.md', content: parsed['agent.md'] || '# Agent Instructions', language: 'markdown' },
        { name: 'setup.sh', content: parsed['setup.sh'] || '#!/bin/bash', language: 'bash' },
        { name: 'architecture.md', content: parsed['architecture.md'] || '# Architecture', language: 'markdown' },
        { name: 'project_init.json', content: JSON.stringify(formData, null, 2), language: 'json' }
      ];

      setFinalArtifacts(files);
      setIsModalOpen(true);

    } catch (error) {
      console.error("Final Generation Failed:", error);
      alert("Failed to generate final artifacts.");
    } finally {
      setIsGeneratingFinal(false);
    }
  };

  return (
    <div className="min-h-screen bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-fixed bg-slate-50 dark:bg-slate-950 transition-colors duration-500">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-100/40 via-purple-100/40 to-sky-100/40 dark:from-indigo-950/40 dark:via-purple-950/40 dark:to-slate-950/80 pointer-events-none" />
      
      <div className="relative max-w-5xl mx-auto p-4 sm:p-6 lg:p-10">
        <header className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
          <div className="text-center sm:text-left cursor-pointer" onClick={() => setShowLanding(true)}>
            <h1 className="text-3xl sm:text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-sky-600 to-indigo-600 dark:from-sky-400 dark:to-indigo-400 tracking-tight drop-shadow-sm">
              Project AI Planner
            </h1>
            {!showLanding && (
                <p className="text-slate-600 dark:text-slate-400 mt-2 font-medium">
                Orchestrate a team of specialized AI agents.
                </p>
            )}
          </div>
          <ThemeToggle theme={theme} setTheme={setTheme} />
        </header>

        {showLanding ? (
            <LandingPage onStart={() => setShowLanding(false)} />
        ) : (
            <>
                <Stepper steps={STEPS} currentStep={currentStep} onStepClick={(step) => {
                // Prevent skipping ahead to generated steps if data isn't ready
                if (step < currentStep || (step === 3 && draftPlan)) {
                    if(showQuestionnaire) setShowQuestionnaire(false);
                    setCurrentStep(step);
                }
                }} />
                
                <div className="glass-panel rounded-2xl shadow-xl border border-white/50 dark:border-slate-800 backdrop-blur-md overflow-hidden transition-all duration-300">
                <div className="p-6 sm:p-8 lg:p-10 min-h-[400px]">
                    
                    {/* Step 1: Discovery */}
                    {currentStep === 0 && (
                    <div key="step0" className="space-y-8 animate-fade-in-up">
                        <div className="mb-8 p-6 bg-gradient-to-r from-slate-50 to-white dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700/60 rounded-xl shadow-sm">
                        <Select
                            label="🚀 Load a Starter Template (Optional)"
                            id="template-loader"
                            onChange={handleTemplateChange}
                            value=""
                        >
                            <option value="">Choose a starting point...</option>
                            {templates.map(t => <option key={t.name} value={t.name}>{t.name}</option>)}
                        </Select>
                        </div>

                        <FormFieldset title="Project Strategy">
                        <Input
                            label="Project Name"
                            id="projectName"
                            value={formData.projectName}
                            onChange={(e) => handleChange('projectName', e.target.value)}
                            error={errors.projectName}
                            required
                            placeholder="e.g., OmniTask SaaS Platform"
                        />
                        <Textarea
                            label="Project Vision"
                            id="projectVision"
                            value={formData.projectVision}
                            onChange={(e) => handleChange('projectVision', e.target.value)}
                            rows={5}
                            error={errors.projectVision}
                            required
                            placeholder="Describe the high-level goal, target audience, key problems solved, and expected business impact."
                        />
                         <FileUpload 
                            files={formData.projectFiles} 
                            onFilesChange={(files) => handleChange('projectFiles', files)} 
                         />
                        </FormFieldset>
                    </div>
                    )}

                    {/* Step 2: Architecture */}
                    {currentStep === 1 && (
                    <div key="step1" className="space-y-8 animate-fade-in-up">
                        <FormFieldset title="Requirements & Features">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 ml-1">
                              User Stories & Key Features <span className="text-red-500">*</span>
                            </label>
                            <div className="space-y-3">
                              {formData.userStories.map((story, index) => (
                                <div key={index} className="flex gap-2 items-start animate-fade-in-up">
                                  <div className="flex-1">
                                    <Textarea
                                      label={`Story ${index + 1}`}
                                      id={`userStory-${index}`}
                                      value={story}
                                      onChange={(e) => handleUserStoryChange(index, e.target.value)}
                                      placeholder="As a [User Role], I want to [Action], so that I can [Benefit]..."
                                      rows={2}
                                      // Only show required error on the first one if empty, or generic error handled above
                                    />
                                  </div>
                                  <button
                                    onClick={() => removeUserStory(index)}
                                    className="mt-8 p-2 text-slate-400 hover:text-red-500 transition-colors"
                                    disabled={formData.userStories.length === 1 && index === 0}
                                    title="Remove Story"
                                  >
                                    <XIcon className="w-5 h-5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                            <Button 
                              onClick={addUserStory} 
                              type="button" 
                              className="mt-4 bg-sky-50 dark:bg-slate-800 text-sky-600 dark:text-sky-400 hover:bg-sky-100 dark:hover:bg-slate-700 border border-sky-200 dark:border-slate-600 !shadow-none"
                            >
                              + Add User Story
                            </Button>
                             {errors.userStories && (
                                <p className="mt-2 text-sm text-red-600 dark:text-red-400 animate-fade-in-up">
                                  {errors.userStories}
                                </p>
                              )}
                          </div>
                        </FormFieldset>

                        <FormFieldset title="Technical Architecture">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <MultiSelect
                            label="Tech Stack Preference"
                            options={techStackOptions}
                            selectedOptions={formData.techStack}
                            onChange={(selected) => handleChange('techStack', selected)}
                            />
                            <MultiSelect
                            label="Third-Party Integrations"
                            options={integrationOptions}
                            selectedOptions={formData.integrations}
                            onChange={(selected) => handleChange('integrations', selected)}
                            />
                        </div>
                        <Select
                            label="Folder Structure Pattern"
                            id="folderStructure"
                            value={formData.folderStructure}
                            onChange={(e) => handleChange('folderStructure', e.target.value)}
                            error={errors.folderStructure}
                            required
                        >
                            <option value="">Select an architecture pattern</option>
                            {folderStructureOptions.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                        </Select>
                        <MultiSelect
                            label="Core System Components"
                            options={componentOptions}
                            selectedOptions={formData.components}
                            onChange={(selected) => handleChange('components', selected)}
                        />
                        </FormFieldset>
                        
                        <FormFieldset title="DevOps Standards">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Select
                                label="Pull Request Template"
                                id="pullRequestTemplate"
                                value={formData.pullRequestTemplate}
                                onChange={(e) => handleChange('pullRequestTemplate', e.target.value)}
                                error={errors.pullRequestTemplate}
                                required
                            >
                                <option value="">Select style</option>
                                {prTemplateOptions.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                            </Select>
                            <Select
                                label="Issue Template"
                                id="issueTemplate"
                                value={formData.issueTemplate}
                                onChange={(e) => handleChange('issueTemplate', e.target.value)}
                                error={errors.issueTemplate}
                                required
                            >
                                <option value="">Select style</option>
                                {issueTemplateOptions.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                            </Select>
                            <Select
                                label="Contributing Guide"
                                id="contributingGuide"
                                value={formData.contributingGuide}
                                onChange={(e) => handleChange('contributingGuide', e.target.value)}
                                error={errors.contributingGuide}
                                required
                            >
                                <option value="">Select style</option>
                                {contributingGuideOptions.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                            </Select>
                            </div>
                        </FormFieldset>
                    </div>
                    )}

                    {/* Step 3: AI Team Assembly OR Discovery Questions */}
                    {currentStep === 2 && (
                    <div key="step2" className="space-y-6 animate-fade-in-up">
                        {showQuestionnaire ? (
                            <Questionnaire 
                                questions={discoveryQuestions} 
                                onSubmit={handleQuestionnaireSubmit}
                                isProcessing={isOrchestrating}
                            />
                        ) : isOrchestrating ? (
                            <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                                <SpinnerIcon className="w-12 h-12 text-sky-500 mb-4" />
                                <p className="text-lg font-medium">Analyze Requirements...</p>
                                <p className="text-sm opacity-70">Consulting agents for discovery questions.</p>
                            </div>
                        ) : (
                            <>
                                <div className="bg-gradient-to-r from-sky-50 to-indigo-50 dark:from-sky-900/20 dark:to-indigo-900/20 p-5 rounded-xl border border-sky-100 dark:border-sky-800/50 shadow-sm">
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 bg-sky-100 dark:bg-sky-800 rounded-lg text-sky-600 dark:text-sky-200">
                                            <SparklesIcon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-sky-900 dark:text-sky-100 mb-1">AI Orchestration Mode</h3>
                                            <p className="text-sm text-sky-800/80 dark:text-sky-300 leading-relaxed">
                                                Customize your expert AI team. Each agent brings specific domain knowledge and strictly follows defined guardrails.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                
                                <AgentSelector 
                                agents={agents} 
                                selection={agentSelection} 
                                onChange={setAgentSelection} 
                                />
                            </>
                        )}
                    </div>
                    )}

                    {/* Step 4: Review & Refine (New) */}
                    {currentStep === 3 && (
                    <div key="step3" className="space-y-6 animate-fade-in-up">
                        {isRefining && !draftPlan ? (
                            <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                                <SpinnerIcon className="w-12 h-12 text-sky-500 mb-4" />
                                <p className="text-lg font-medium">Orchestrating AI Agents...</p>
                                <p className="text-sm opacity-70">Synthesizing strategy, architecture, and design.</p>
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center justify-between">
                                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Review Project Blueprint</h2>
                                    <span className="text-sm px-3 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 rounded-full font-medium border border-amber-200 dark:border-amber-800">
                                        Draft Mode
                                    </span>
                                </div>

                                {/* Draft Preview Box */}
                                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-6 max-h-[500px] overflow-y-auto scrollbar-thin shadow-inner font-mono text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                                    {draftPlan}
                                </div>

                                {/* Feedback Section */}
                                <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700" ref={feedbackRef}>
                                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-2">
                                        <SparklesIcon className="w-4 h-4 text-sky-500" />
                                        Refine with AI
                                    </h3>
                                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                                        Review the plan above. If you want changes (e.g., "Change database to MongoDB", "Add a mobile app section"), type them below and the AI will rewrite the plan.
                                    </p>
                                    
                                    <Textarea 
                                        label="Feedback / Change Requests"
                                        id="feedback"
                                        value={userFeedback}
                                        onChange={(e) => setUserFeedback(e.target.value)}
                                        placeholder="E.g., The architecture seems too complex for an MVP. Simplify it to use Firebase instead of a custom backend."
                                        rows={3}
                                    />
                                    
                                    <div className="flex justify-end mt-4">
                                        <Button 
                                            onClick={handleRefinePlan} 
                                            disabled={!userFeedback.trim() || isRefining}
                                            className="bg-slate-600 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600"
                                        >
                                            {isRefining ? <><SpinnerIcon className="w-4 h-4 mr-2"/> Refining...</> : 'Update Plan'}
                                        </Button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                    )}

                    {/* Step 5: Final Generation */}
                    {currentStep === 4 && (
                    <div key="step4" className="space-y-8 animate-fade-in-up text-center py-12">
                        <div className="max-w-xl mx-auto space-y-8">
                        <div className="relative inline-block group">
                            <div className="absolute inset-0 bg-emerald-500 blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-500 rounded-full"></div>
                            <div className="relative bg-white dark:bg-slate-800 p-8 rounded-full shadow-2xl border-4 border-slate-50 dark:border-slate-700">
                                {isGeneratingFinal ? (
                                    <SpinnerIcon className="w-20 h-20 text-emerald-500" />
                                ) : (
                                    <SparklesIcon className="w-20 h-20 text-emerald-500" />
                                )}
                            </div>
                        </div>
                        
                        <div>
                            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">
                                {isGeneratingFinal ? "Building Artifacts..." : "Blueprint Approved"}
                            </h2>
                            <p className="text-slate-600 dark:text-slate-400 text-lg">
                                {isGeneratingFinal 
                                    ? "Generating Scrum Epics, Tasks, Git Scripts, and Agent instructions..." 
                                    : "Your comprehensive project package is ready."}
                            </p>
                        </div>
                        
                        {!isGeneratingFinal && (
                            <Button onClick={() => setIsModalOpen(true)} className="w-full py-4 text-lg font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-emerald-500/30 shadow-xl hover:shadow-2xl hover:shadow-emerald-500/40 transform hover:-translate-y-1 transition-all duration-300">
                                View Generated Artifacts
                            </Button>
                        )}
                        </div>
                    </div>
                    )}
                </div>
                
                {/* Footer Navigation */}
                <div className="bg-slate-50/80 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 p-6 flex justify-between items-center backdrop-blur-sm">
                    <Button 
                        onClick={handleBack} 
                        disabled={currentStep === 0 || isGeneratingFinal || isRefining || (isOrchestrating && !showQuestionnaire)}
                        className={`flex items-center gap-2 px-6 ${currentStep === 0 ? 'opacity-0 pointer-events-none' : ''} bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm`}
                    >
                        <ChevronLeftIcon className="w-4 h-4" /> Back
                    </Button>
                    
                    {/* Dynamic Next Button */}
                    {currentStep < 2 && (
                    <Button onClick={handleNext} className="flex items-center gap-2 px-8 shadow-lg shadow-sky-500/20">
                        Next Step <ChevronRightIcon className="w-4 h-4" />
                    </Button>
                    )}

                    {currentStep === 2 && !showQuestionnaire && (
                    <Button onClick={handleNext} disabled={isOrchestrating} className="flex items-center gap-2 px-8 shadow-lg shadow-sky-500/20">
                        {isOrchestrating ? 'Analyzing...' : 'Start Orchestration'} <SparklesIcon className="w-4 h-4" />
                    </Button>
                    )}

                    {currentStep === 3 && (
                        <Button onClick={handleFinalize} disabled={isRefining || !draftPlan} className="flex items-center gap-2 px-8 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-lg shadow-emerald-500/20">
                            Approve & Generate Tasks <ChevronRightIcon className="w-4 h-4" />
                        </Button>
                    )}
                </div>
                </div>
            </>
        )}

        <PreviewModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          loading={isGeneratingFinal}
          files={finalArtifacts}
          onReset={resetProject}
        />
      </div>
    </div>
  );
}