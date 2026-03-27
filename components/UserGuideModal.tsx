import React, { useState, useMemo, useEffect } from 'react';
import { Language, Feature } from '../types';
import { XIcon, FeatureIcon, BookOpenIcon } from './Icons';
import { GUIDE_CONTENT } from '../constants';

const SimpleMarkdownRenderer: React.FC<{ text: string }> = ({ text }) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return (
        <p>
            {parts.map((part, index) =>
                part.startsWith('**') && part.endsWith('**') ?
                <strong key={index} className="font-bold text-neutral-100">{part.slice(2, -2)}</strong> :
                part
            )}
        </p>
    );
};


interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  features: Feature[];
}

export const UserGuideModal: React.FC<UserGuideModalProps> = ({ isOpen, onClose, language, features }) => {
  const [selectedFeature, setSelectedFeature] = useState<Feature | undefined>(features?.[0]);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredFeatures = useMemo(() => {
    if (!searchTerm) return features;
    return features.filter(f =>
      f.name_en.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.name_vi.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, features]);
  
  useEffect(() => {
    if (filteredFeatures.length > 0 && !filteredFeatures.find(f => f.id === selectedFeature?.id)) {
      setSelectedFeature(filteredFeatures[0]);
    } else if (filteredFeatures.length === 0) {
      setSelectedFeature(undefined);
    }
  }, [filteredFeatures, selectedFeature]);

  const guide = selectedFeature ? (GUIDE_CONTENT[selectedFeature.id]?.[language] || { title: selectedFeature[`name_${language}`], steps: [language === 'vi' ? "Chưa có hướng dẫn cho tính năng này." : "No guide available for this feature yet."] }) : null;

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-neutral-900 rounded-lg shadow-2xl w-full max-w-5xl h-full max-h-[85vh] flex overflow-hidden border border-neutral-700"
        onClick={e => e.stopPropagation()}
      >
        {/* Sidebar */}
        <div className="w-1/3 md:w-1/4 bg-black/20 border-r border-neutral-800 flex flex-col">
            <div className="p-4 border-b border-neutral-800 flex-shrink-0">
                 <input
                    type="text"
                    placeholder={language === 'vi' ? 'Tìm tính năng...' : 'Find a feature...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-2 bg-neutral-700 border border-neutral-600 rounded-md focus:ring-2 focus:ring-amber-500 text-white"
                 />
            </div>
            <nav className="flex-1 overflow-y-auto p-2">
                {filteredFeatures.map(feature => (
                    <button
                        key={feature.id}
                        onClick={() => setSelectedFeature(feature)}
                        className={`w-full flex items-center gap-3 p-3 my-1 rounded-md text-left transition-colors ${
                            selectedFeature?.id === feature.id ? 'bg-amber-500 text-black font-semibold' : 'hover:bg-neutral-800 text-neutral-300'
                        }`}
                    >
                        <FeatureIcon id={feature.id} className="h-5 w-5 flex-shrink-0" />
                        <span className="text-sm">{feature[`name_${language}`]}</span>
                    </button>
                ))}
            </nav>
        </div>
        
        {/* Content */}
        <div className="flex-1 flex flex-col">
            <header className="p-4 border-b border-neutral-800 flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-3">
                    <BookOpenIcon className="h-6 w-6 text-amber-400" />
                    <h2 className="text-xl font-bold text-white">{language === 'vi' ? 'Hướng dẫn sử dụng' : 'User Guide'}</h2>
                </div>
                <button onClick={onClose} className="text-neutral-400 hover:text-white transition-colors">
                    <XIcon className="h-6 w-6" />
                </button>
            </header>
            <main className="flex-1 overflow-y-auto p-6">
                {selectedFeature && guide ? (
                    <>
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 bg-neutral-800 rounded-md">
                                <FeatureIcon id={selectedFeature.id} className="h-8 w-8 text-amber-400" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-white">{guide.title}</h3>
                                <p className="text-neutral-400">{selectedFeature[`description_${language}`]}</p>
                            </div>
                        </div>
                        <div className="border-t border-neutral-800 my-4"></div>
                        <div className="space-y-3 text-neutral-300">
                            {guide.steps.map((step, index) => (
                                <SimpleMarkdownRenderer key={index} text={step} />
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="flex items-center justify-center h-full text-neutral-500">
                        <p>{language === 'vi' ? 'Không tìm thấy tính năng.' : 'No feature found.'}</p>
                    </div>
                )}
            </main>
        </div>
      </div>
    </div>
  );
};