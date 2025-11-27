
import React, { useState, useEffect } from 'react';
import type { GeneratedFile } from '../types';
import Button from './Button';
import FileTextIcon from './icons/FileTextIcon';
import CodeIcon from './icons/CodeIcon';
import XIcon from './icons/XIcon';
import SpinnerIcon from './icons/SpinnerIcon';
import SparklesIcon from './icons/SparklesIcon';
import JSZip from 'jszip';

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  loading: boolean;
  files: GeneratedFile[];
  onReset?: () => void;
}

const PreviewModal: React.FC<PreviewModalProps> = ({ isOpen, onClose, loading, files, onReset }) => {
  const [activeFileIndex, setActiveFileIndex] = useState(0);
  const [downloaded, setDownloaded] = useState(false);
  const [isZipping, setIsZipping] = useState(false);

  useEffect(() => {
    if (files.length > 0) setActiveFileIndex(0);
    if (isOpen && loading) setDownloaded(false);
  }, [files, isOpen, loading]);

  if (!isOpen) return null;

  const handleDownloadFile = () => {
    const file = files[activeFileIndex];
    if (!file) return;

    const blob = new Blob([file.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadAll = async () => {
    setIsZipping(true);
    try {
        const zip = new JSZip();
        files.forEach(file => {
            zip.file(file.name, file.content);
        });
        
        const content = await zip.generateAsync({ type: "blob" });
        const url = URL.createObjectURL(content);
        const a = document.createElement('a');
        a.href = url;
        a.download = "project_artifacts.zip";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        setDownloaded(true);
    } catch (e) {
        console.error("Zip failed", e);
        alert("Failed to create zip file");
    } finally {
        setIsZipping(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="relative w-full max-w-5xl max-h-[90vh] bg-white dark:bg-slate-800 rounded-xl shadow-2xl flex flex-col mx-4 overflow-hidden border border-slate-200 dark:border-slate-700" onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
        <header className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                {downloaded ? '🚀 Project Ready' : 'Generated Artifacts'}
              </h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-white transition-colors">
            <XIcon className="w-6 h-6" />
          </button>
        </header>
        
        {/* Body */}
        <div className="flex-grow overflow-hidden flex flex-col min-h-[50vh]">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 dark:text-slate-400 p-10">
                <SpinnerIcon className="w-12 h-12 mb-4 text-sky-500"/>
                <p className="text-xl font-medium animate-pulse">Generating detailed tasks and scripts...</p>
                <p className="text-sm opacity-70 mt-2">Consulting with AI agents...</p>
            </div>
          ) : downloaded ? (
             /* Success View after Download */
             <div className="flex flex-col items-center justify-center h-full p-10 text-center animate-fade-in-up">
                 <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-6">
                    <SparklesIcon className="w-10 h-10 text-green-600 dark:text-green-400" />
                 </div>
                 <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Assets Downloaded Successfully!</h3>
                 <p className="text-slate-600 dark:text-slate-400 max-w-md mb-8">
                     Your project blueprint, task list, and setup scripts have been packaged. 
                     Unzip the file and follow the <code>setup.sh</code> instructions to get started.
                 </p>
                 
                 <div className="flex gap-4">
                     <Button onClick={onClose} className="bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600">
                         Return to Editor
                     </Button>
                     {onReset && (
                        <Button onClick={onReset} className="bg-sky-600 hover:bg-sky-500 text-white shadow-lg shadow-sky-500/30">
                            Start New Project
                        </Button>
                     )}
                 </div>
             </div>
          ) : (
             /* Standard File Preview View */
             <>
                <div className="flex-shrink-0 px-4 pt-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                    <nav className="-mb-px flex space-x-4 overflow-x-auto scrollbar-thin pb-1" aria-label="Tabs">
                    {files.map((file, index) => (
                        <button
                        key={file.name}
                        onClick={() => setActiveFileIndex(index)}
                        className={`${activeFileIndex === index 
                            ? 'border-sky-500 text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-slate-700/50' 
                            : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-500'}
                            group inline-flex items-center py-2.5 px-3 border-b-2 font-medium text-sm transition-colors rounded-t-md whitespace-nowrap`}
                        >
                        {file.language === 'json' || file.language === 'bash' ? <CodeIcon className="mr-2 h-4 w-4 opacity-70"/> : <FileTextIcon className="mr-2 h-4 w-4 opacity-70"/>}
                        <span>{file.name}</span>
                        </button>
                    ))}
                    </nav>
                </div>

                <div className="flex-grow p-0 overflow-hidden bg-slate-100 dark:bg-slate-900 relative">
                    {files[activeFileIndex] && (
                        <div className="absolute inset-0 p-4 overflow-auto scrollbar-thin">
                             <pre className="text-sm text-slate-800 dark:text-slate-300 whitespace-pre-wrap break-words font-mono">
                                <code>{files[activeFileIndex].content}</code>
                            </pre>
                        </div>
                    )}
                </div>
             </>
          )}
        </div>

        {/* Footer */}
        {!downloaded && !loading && (
            <footer className="flex items-center justify-between p-5 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-500">
                {files.length} files generated
            </div>
            <div className="flex space-x-3">
                <Button 
                    onClick={handleDownloadFile} 
                    className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 !text-sm !py-2"
                >
                    Download Current File
                </Button>
                <Button 
                    onClick={handleDownloadAll} 
                    disabled={isZipping}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-500/20 !text-sm !py-2"
                >
                    {isZipping ? <SpinnerIcon className="w-4 h-4 mr-2"/> : null}
                    {isZipping ? "Zipping..." : "Download All (.zip)"}
                </Button>
            </div>
            </footer>
        )}
      </div>
    </div>
  );
};

export default PreviewModal;
