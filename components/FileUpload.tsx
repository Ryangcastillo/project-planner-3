
import React, { useRef } from 'react';
import Button from './Button';
import XIcon from './icons/XIcon';
import FileTextIcon from './icons/FileTextIcon';

interface FileUploadProps {
  files: { name: string; content: string }[];
  onFilesChange: (files: { name: string; content: string }[]) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ files, onFilesChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      const processedFiles = await Promise.all(
        newFiles.map(async (file) => {
          const text = await file.text();
          return { name: file.name, content: text };
        })
      );
      
      // Filter out duplicates based on name
      const uniqueNewFiles = processedFiles.filter(
          newFile => !files.some(existing => existing.name === newFile.name)
      );

      onFilesChange([...files, ...uniqueNewFiles]);
      
      // Reset input so same file can be selected again if needed
      if (fileInputRef.current) {
          fileInputRef.current.value = '';
      }
    }
  };

  const removeFile = (nameToRemove: string) => {
    onFilesChange(files.filter(f => f.name !== nameToRemove));
  };

  const triggerUpload = () => {
      fileInputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
           Attached Context Files (Optional)
        </label>
        <span className="text-xs text-slate-500">.txt, .md, .json, .csv, code files</span>
      </div>
      
      <div 
        onClick={triggerUpload}
        className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 text-center hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:border-sky-400 transition-all cursor-pointer group"
      >
        <input 
            type="file" 
            multiple 
            accept=".txt,.md,.json,.csv,.xml,.js,.ts,.tsx,.py,.java,.html,.css" 
            ref={fileInputRef} 
            className="hidden" 
            onChange={handleFileSelect}
        />
        <div className="flex flex-col items-center gap-2">
            <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-full group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6 text-slate-500 dark:text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">
                Click to attach files
            </p>
            <p className="text-xs text-slate-500">
                Upload requirements, notes, or existing code snippets to give the AI context.
            </p>
        </div>
      </div>

      {files.length > 0 && (
        <div className="flex flex-wrap gap-3 animate-fade-in-up">
            {files.map((file) => (
                <div key={file.name} className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm text-sm text-slate-700 dark:text-slate-300">
                    <FileTextIcon className="w-4 h-4 text-sky-500" />
                    <span className="truncate max-w-[150px]">{file.name}</span>
                    <button 
                        onClick={(e) => { e.stopPropagation(); removeFile(file.name); }}
                        className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full text-slate-400 hover:text-red-500 transition-colors"
                    >
                        <XIcon className="w-3.5 h-3.5" />
                    </button>
                </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
