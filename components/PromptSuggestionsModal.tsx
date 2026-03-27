
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Language } from '../types';
import { XIcon, ChevronDownIcon, CheckCircleIcon } from './Icons';

interface PromptSuggestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (prompt: string, isKeyword?: boolean) => void;
  featureSuggestions: string[];
  librarySuggestions: { [libraryKey: string]: { [key in Language]?: { [category: string]: string[] } } };
  language: Language;
}

const AccordionItem: React.FC<{ title: string; children: React.ReactNode; defaultOpen?: boolean }> = ({ title, children, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className="border-b border-neutral-800">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center p-3 text-left hover:bg-neutral-800/50"
            >
                <span className="font-semibold text-neutral-200">{title}</span>
                <ChevronDownIcon className={`h-5 w-5 text-neutral-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && <div className="p-3">{children}</div>}
        </div>
    );
};

// Helper to format library keys for display
const formatLibraryKey = (key: string) => {
    if (key === 'prompt-builder') {
        return 'Prompt Builder';
    }
    return key.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

export const PromptSuggestionsModal: React.FC<PromptSuggestionsModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  featureSuggestions,
  librarySuggestions,
  language,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [recentlyAdded, setRecentlyAdded] = useState<string | null>(null);

  const hasFeatureSuggestions = featureSuggestions && featureSuggestions.length > 0;
  const libraryKeys = Object.keys(librarySuggestions);

  const [activeTab, setActiveTab] = useState(hasFeatureSuggestions ? 'feature' : libraryKeys[0] || 'feature');

  // Effect to reset the tab and focus input when the modal opens
  useEffect(() => {
    if (isOpen) {
        setSearchTerm(''); // Clear search on open
        if (hasFeatureSuggestions) {
            setActiveTab('feature');
        } else {
            setActiveTab(libraryKeys.includes('prompt-builder') ? 'prompt-builder' : (libraryKeys[0] || 'feature'));
        }
        setTimeout(() => searchInputRef.current?.focus(), 150); // Auto-focus with delay for transition
    }
  }, [isOpen, hasFeatureSuggestions, libraryKeys]);

  const filteredFeatureSuggestions = useMemo(() => {
    if (!searchTerm) return featureSuggestions;
    return featureSuggestions.filter(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [searchTerm, featureSuggestions]);
  
  const currentLibraryContent = useMemo(() => {
      if (activeTab === 'feature') return {};
      const library = librarySuggestions[activeTab];
      return library?.[language] || library?.['en'] || {};
  }, [activeTab, language, librarySuggestions]);

  const filteredLibraryContent = useMemo(() => {
      if (!currentLibraryContent) return {};
      if (!searchTerm) return currentLibraryContent;
      const filtered: { [category: string]: string[] } = {};
      for (const category in currentLibraryContent) {
          if (Object.prototype.hasOwnProperty.call(currentLibraryContent, category)) {
            const matchingPrompts = currentLibraryContent[category].filter(p => p.toLowerCase().includes(searchTerm.toLowerCase()));
            if(matchingPrompts.length > 0) {
                filtered[category] = matchingPrompts;
            }
          }
      }
      return filtered;
  }, [searchTerm, currentLibraryContent]);

  const handleSelectWithFeedback = (prompt: string, isKeyword: boolean) => {
    onSelect(prompt, isKeyword);
    if (isKeyword) {
        setRecentlyAdded(prompt);
        setTimeout(() => setRecentlyAdded(null), 1200);
    }
  };

  if (!isOpen) return null;

  const tabNameToDisplay: { [key: string]: string } = {
      'feature': language === 'vi' ? 'Cho tính năng này' : 'For This Feature',
      'prompt-builder': language === 'vi' ? 'Xây dựng Prompt' : 'Prompt Builder',
      'vietnam-inspiration': language === 'vi' ? 'Cảm hứng Việt Nam' : 'Vietnam Inspiration',
      'vietnam-architecture-8k': language === 'vi' ? 'Kiến trúc VN 8K' : 'VN Architecture 8K',
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-neutral-900 rounded-lg shadow-2xl w-full max-w-4xl h-full max-h-[80vh] flex flex-col overflow-hidden border border-neutral-700"
        onClick={e => e.stopPropagation()}
      >
        <header className="p-4 border-b border-neutral-800 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-lg font-bold text-white">{language === 'vi' ? 'Thư viện Gợi ý Prompt' : 'Prompt Suggestion Library'}</h2>
          </div>
          <button onClick={onClose} className="text-neutral-400 hover:text-white transition-colors">
            <XIcon className="h-6 w-6" />
          </button>
        </header>
        
        <div className="p-4 flex-shrink-0 border-b border-neutral-800">
            <div className="flex items-stretch gap-4">
                 <input 
                    ref={searchInputRef}
                    type="text"
                    placeholder={language === 'vi' ? 'Tìm kiếm trong thư viện...' : 'Search library...'}
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="flex-grow p-2 bg-neutral-700 border border-neutral-600 rounded-md focus:ring-2 focus:ring-amber-500 text-white"
                />
            </div>
             <div className="flex items-center gap-2 mt-3 flex-wrap">
                 {hasFeatureSuggestions && (
                     <button onClick={() => setActiveTab('feature')} className={`px-3 py-1 text-sm rounded-full ${activeTab === 'feature' ? 'bg-amber-500 text-black font-semibold' : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'}`}>
                         {tabNameToDisplay['feature']}
                     </button>
                 )}
                 {libraryKeys.map(libKey => (
                    <button 
                        key={libKey}
                        onClick={() => setActiveTab(libKey)} 
                        className={`px-3 py-1 text-sm rounded-full capitalize ${activeTab === libKey ? 'bg-amber-500 text-black font-semibold' : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'}`}
                    >
                        {tabNameToDisplay[libKey] || formatLibraryKey(libKey)}
                    </button>
                 ))}
            </div>
        </div>

        <main className="flex-1 overflow-y-auto">
            {activeTab === 'feature' ? (
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredFeatureSuggestions.map((prompt, index) => (
                      <button
                        key={index}
                        onClick={() => onSelect(prompt, false)}
                        className="text-left p-3 bg-neutral-800/50 rounded-md hover:bg-amber-500/20 hover:border-amber-500 border border-transparent transition-all duration-200"
                      >
                        <p className="text-sm text-neutral-300">{prompt}</p>
                      </button>
                    ))}
                    {filteredFeatureSuggestions.length === 0 && (
                         <div className="text-center py-10 text-neutral-500 md:col-span-2">
                             <p>{language === 'vi' ? 'Không tìm thấy gợi ý phù hợp.' : 'No matching suggestions found.'}</p>
                         </div>
                     )}
                </div>
            ) : (
                <div>
                    {(Object.entries(filteredLibraryContent) as [string, string[]][]).map(([category, prompts], index) => (
                        <AccordionItem key={category} title={`${category} (${prompts.length})`} defaultOpen={index === 0 && !searchTerm}>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {prompts.map((prompt, pIndex) => {
                                    const isAdded = recentlyAdded === prompt;
                                    return (
                                        <button
                                            key={pIndex}
                                            onClick={() => handleSelectWithFeedback(prompt, activeTab === 'prompt-builder')}
                                            className={`relative text-left p-3 rounded-md border transition-all duration-200 ${isAdded ? 'bg-green-500/20 border-green-500/50' : 'bg-neutral-800 hover:bg-amber-500/20 border-transparent hover:border-amber-500/40'}`}
                                        >
                                            <p className="text-sm text-neutral-300">{prompt}</p>
                                            {isAdded && (
                                                <span className="absolute top-2 right-2 flex items-center gap-1 text-xs text-green-400">
                                                    <CheckCircleIcon className="h-4 w-4" />
                                                    {language === 'vi' ? 'Đã thêm' : 'Added'}
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </AccordionItem>
                    ))}
                    {Object.keys(filteredLibraryContent).length === 0 && (
                         <div className="text-center py-10 text-neutral-500">
                             <p>{language === 'vi' ? 'Không tìm thấy gợi ý phù hợp.' : 'No matching suggestions found.'}</p>
                         </div>
                     )}
                </div>
            )}
        </main>
      </div>
    </div>
  );
};
