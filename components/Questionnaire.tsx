
import React, { useState } from 'react';
import type { DiscoveryQuestion, DiscoveryAnswer } from '../types';
import Button from './Button';
import SparklesIcon from './icons/SparklesIcon';
import ChevronRightIcon from './icons/ChevronRightIcon';

interface QuestionnaireProps {
  questions: DiscoveryQuestion[];
  onSubmit: (answers: DiscoveryAnswer[]) => void;
  isProcessing: boolean;
}

const Questionnaire: React.FC<QuestionnaireProps> = ({ questions, onSubmit, isProcessing }) => {
  const [answers, setAnswers] = useState<Record<string, string[]>>({});

  const handleOptionChange = (questionId: string, option: string, isMultiple: boolean) => {
    setAnswers(prev => {
      const current = prev[questionId] || [];
      if (isMultiple) {
        if (current.includes(option)) {
          return { ...prev, [questionId]: current.filter(o => o !== option) };
        } else {
          return { ...prev, [questionId]: [...current, option] };
        }
      } else {
        return { ...prev, [questionId]: [option] };
      }
    });
  };

  const isComplete = questions.every(q => (answers[q.id] && answers[q.id].length > 0));

  const handleSubmit = () => {
    const formattedAnswers: DiscoveryAnswer[] = questions.map(q => ({
      questionId: q.id,
      questionText: q.text,
      selectedOptions: answers[q.id] || []
    }));
    onSubmit(formattedAnswers);
  };

  return (
    <div className="animate-fade-in-up space-y-8">
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 p-6 rounded-xl border border-amber-100 dark:border-amber-800/50 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-amber-100 dark:bg-amber-800 rounded-lg text-amber-600 dark:text-amber-200 shadow-sm">
             <SparklesIcon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-amber-900 dark:text-amber-100 mb-2">Discovery & Clarification</h3>
            <p className="text-amber-800/80 dark:text-amber-300 leading-relaxed">
              Our AI Architects have analyzed your requirements and need a few quick clarifications to build the perfect plan.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {questions.map((q, index) => (
          <div key={q.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <h4 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4 flex gap-3">
              <span className="flex-shrink-0 w-7 h-7 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-sm font-bold text-slate-500 border border-slate-200 dark:border-slate-700">
                {index + 1}
              </span>
              {q.text}
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-10">
              {q.options.map(option => {
                const isSelected = (answers[q.id] || []).includes(option);
                return (
                  <label 
                    key={option} 
                    className={`
                      relative flex items-center p-4 rounded-lg border cursor-pointer transition-all duration-200
                      ${isSelected 
                        ? 'bg-sky-50 dark:bg-sky-900/30 border-sky-500 ring-1 ring-sky-500/50' 
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 hover:border-sky-300'}
                    `}
                  >
                    <input
                      type={q.allowMultiple ? "checkbox" : "radio"}
                      name={q.id}
                      checked={isSelected}
                      onChange={() => handleOptionChange(q.id, option, q.allowMultiple)}
                      className="hidden"
                    />
                    <div className={`w-5 h-5 rounded border flex items-center justify-center mr-3 transition-colors ${
                      isSelected 
                        ? 'bg-sky-500 border-sky-500 text-white' 
                        : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600'
                    } ${!q.allowMultiple && 'rounded-full'}`}>
                      {isSelected && (
                        q.allowMultiple 
                          ? <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                          : <div className="w-2 h-2 bg-white rounded-full" />
                      )}
                    </div>
                    <span className={`text-sm font-medium ${isSelected ? 'text-sky-900 dark:text-sky-100' : 'text-slate-700 dark:text-slate-300'}`}>
                      {option}
                    </span>
                  </label>
                );
              })}
            </div>
            {q.allowMultiple && (
              <p className="text-xs text-slate-500 dark:text-slate-500 mt-2 pl-10">
                * Select all that apply
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-end pt-4">
        <Button 
          onClick={handleSubmit} 
          disabled={!isComplete || isProcessing}
          className="px-8 py-3 text-base shadow-lg shadow-sky-500/20"
        >
          {isProcessing ? 'Generating Plan...' : 'Submit Answers & Continue'} 
          {!isProcessing && <ChevronRightIcon className="w-5 h-5 ml-2" />}
        </Button>
      </div>
    </div>
  );
};

export default Questionnaire;
