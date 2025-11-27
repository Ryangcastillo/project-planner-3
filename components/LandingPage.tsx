
import React from 'react';
import Button from './Button';
import SparklesIcon from './icons/SparklesIcon';
import ChevronRightIcon from './icons/ChevronRightIcon';

interface LandingPageProps {
  onStart: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20 animate-fade-in-up">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sky-50 dark:bg-sky-900/30 border border-sky-100 dark:border-sky-800 text-sky-600 dark:text-sky-300 text-sm font-medium mb-8">
          <SparklesIcon className="w-4 h-4" />
          <span>AI-Powered Project Orchestration</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 dark:text-white mb-6 tracking-tight">
          Project AI Planner <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-indigo-600">Like a Master Architect</span>
        </h1>
        
        <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mb-10 leading-relaxed">
          Don't just write code. Orchestrate a team of specialized AI agents—from Architects to Security Leads—to generate a comprehensive Project Blueprint and setup artifacts in minutes.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4">
            <Button onClick={onStart} className="px-10 py-4 text-lg shadow-xl shadow-sky-500/20 hover:scale-105 transition-transform">
                Start New Project <ChevronRightIcon className="w-5 h-5 ml-2" />
            </Button>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="px-10 py-4 text-lg font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center justify-center">
                Learn More
            </a>
        </div>
      </div>

      {/* Workflow Section */}
      <div className="max-w-6xl mx-auto px-4 py-20 w-full">
        <h2 className="text-3xl font-bold text-center text-slate-800 dark:text-slate-100 mb-16">How It Works</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <WorkflowCard 
                step="1"
                title="Define Vision"
                desc="Describe your idea, upload requirements files, and select your tech stack preferences."
                icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>}
            />
            <WorkflowCard 
                step="2"
                title="Assemble Team"
                desc="Select specialized AI agents (QA, DevOps, Security) and set their operating parameters."
                icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
            />
             <WorkflowCard 
                step="3"
                title="Orchestrate"
                desc="The agents collaborate to ask clarifying questions and generate a master blueprint."
                icon={<SparklesIcon className="w-6 h-6" />}
            />
             <WorkflowCard 
                step="4"
                title="Generate Artifacts"
                desc="Download a comprehensive package: PRD, Agile Tasks, Git scripts, and Agent instructions."
                icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>}
            />
        </div>
      </div>
    </div>
  );
};

const WorkflowCard = ({ step, title, desc, icon }: { step: string, title: string, desc: string, icon: React.ReactNode }) => (
    <div className="relative bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
        <div className="absolute -top-4 -left-4 w-10 h-10 bg-gradient-to-br from-sky-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg">
            {step}
        </div>
        <div className="mt-4 mb-4 text-sky-500 dark:text-sky-400">
            {icon}
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{title}</h3>
        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{desc}</p>
    </div>
);

export default LandingPage;