import React, { useState } from 'react';
import { Language } from '../types';
import { XIcon, CopyIcon, MagnifyingGlassIcon } from './Icons';
import { MarkdownRenderer } from './MarkdownRenderer';

interface ImageAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: { imageSrc: string; prompt: string; analysis: string; } | null;
  isLoading: boolean;
  language: Language;
}

export const ImageAnalysisModal: React.FC<ImageAnalysisModalProps> = ({ isOpen, onClose, result, isLoading, language }) => {
  const [copyStatus, setCopyStatus] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    if (result?.analysis) {
        navigator.clipboard.writeText(result.analysis).then(() => {
            setCopyStatus(true);
            setTimeout(() => setCopyStatus(false), 2000);
        });
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-neutral-900 rounded-lg shadow-2xl w-full max-w-4xl h-full max-h-[85vh] flex flex-col overflow-hidden border border-neutral-700"
        onClick={e => e.stopPropagation()}
      >
        <header className="p-4 border-b border-neutral-800 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-3">
                <MagnifyingGlassIcon className="h-6 w-6 text-amber-400" />
                <h2 className="text-xl font-bold text-white">{language === 'vi' ? 'Phân tích Hình ảnh' : 'Image Analysis'}</h2>
            </div>
          <button onClick={onClose} className="text-neutral-400 hover:text-white transition-colors">
            <XIcon className="h-6 w-6" />
          </button>
        </header>
        <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
            {/* Left Panel: Context */}
            <div className="w-full md:w-1/3 bg-black/20 p-4 border-b md:border-b-0 md:border-r border-neutral-800 flex flex-col gap-4 overflow-y-auto">
                <div>
                    <img src={result?.imageSrc} alt={language === 'vi' ? 'Ảnh được phân tích' : 'Analyzed image'} className="w-full rounded-md aspect-square object-contain bg-black/30" />
                </div>
                <div>
                    <h4 className="font-semibold text-neutral-400 text-sm mb-1">{language === 'vi' ? 'Prompt Gốc' : 'Original Prompt'}</h4>
                    <p className="text-xs text-neutral-300 bg-neutral-800/50 p-2 rounded-md">{result?.prompt || '...'}</p>
                </div>
            </div>
            {/* Right Panel: Analysis */}
            <div className="flex-1 p-6 overflow-y-auto relative">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center h-full text-neutral-400">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-amber-400 mb-4"></div>
                        <p className="text-lg font-semibold">{language === 'vi' ? 'AI đang phân tích...' : 'AI is analyzing...'}</p>
                    </div>
                ) : result?.analysis ? (
                    <>
                        <button onClick={handleCopy} className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 bg-neutral-800 rounded-md text-sm hover:bg-neutral-700">
                            <CopyIcon className="h-4 w-4" />
                            {copyStatus ? (language === 'vi' ? 'Đã sao chép!' : 'Copied!') : (language === 'vi' ? 'Sao chép' : 'Copy')}
                        </button>
                        <MarkdownRenderer content={result.analysis} />
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-neutral-500">
                        <p>{language === 'vi' ? 'Không thể tải kết quả phân tích.' : 'Could not load analysis.'}</p>
                    </div>
                )}
            </div>
        </main>
      </div>
    </div>
  );
};
