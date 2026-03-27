import React, { useState } from 'react';
import { Language, Feature, AppView } from '../types';
import { SparklesIcon, FeatureIcon, ControlsIcon } from './Icons';

interface FeatureSelectionSheetProps {
    isOpen: boolean;
    onClose: () => void;
    features: Feature[];
    language: Language;
    onSelectFeature: (featureId: string) => void;
}

const FeatureSelectionSheet: React.FC<FeatureSelectionSheetProps> = ({ isOpen, onClose, features, language, onSelectFeature }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/60 z-40 animate-fade-in" onClick={onClose}>
            <div className="absolute bottom-0 left-0 right-0 bg-neutral-900 rounded-t-2xl p-4 animate-slide-in-up" style={{paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))'}} onClick={e => e.stopPropagation()}>
                <h3 className="text-lg font-bold text-white mb-4">{language === 'vi' ? 'Chọn tính năng' : 'Select Feature'}</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[50vh] overflow-y-auto">
                    {features.map(feature => (
                        <button key={feature.id} onClick={() => { onSelectFeature(feature.id); onClose(); }} className="flex flex-col items-center gap-2 p-3 text-center bg-neutral-800 rounded-md hover:bg-amber-500/20">
                            <FeatureIcon id={feature.id} className="h-8 w-8 text-amber-400" />
                            <span className="text-xs text-neutral-200">{feature[`name_${language}`]}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}

interface MobileActionbarProps {
  language: Language;
  activeFeature?: Feature;
  features: Feature[];
  onSelectView: (view: AppView) => void;
  onToggleInspectorPanel: () => void;
  onSubmit: () => void;
  loadingAction: string | null;
}

export const BottomNavbar: React.FC<MobileActionbarProps> = ({ language, activeFeature, features, onSelectView, onToggleInspectorPanel, onSubmit, loadingAction }) => {
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    return (
        <>
            <div className="fixed bottom-0 left-0 right-0 z-40 h-20 bg-neutral-950/80 backdrop-blur-sm border-t border-neutral-800 flex items-center justify-around px-4 md:hidden" style={{paddingBottom: 'env(safe-area-inset-bottom)'}}>
                {/* Feature Switcher */}
                <button onClick={() => setIsSheetOpen(true)} className="flex flex-col items-center justify-center text-neutral-300 hover:text-amber-400 w-24 h-full">
                    {activeFeature ? <FeatureIcon id={activeFeature.id} className="h-6 w-6"/> : <SparklesIcon className="h-6 w-6"/>}
                    <span className="text-xs mt-1 truncate w-full">{activeFeature ? activeFeature[`name_${language}`] : (language === 'vi' ? 'Tính năng' : 'Features')}</span>
                </button>

                {/* Generate Button */}
                <button
                    onClick={onSubmit}
                    disabled={!!loadingAction}
                    className="w-16 h-16 rounded-full bg-amber-500 text-black flex items-center justify-center -translate-y-1/2 shadow-lg hover:bg-amber-600 transition-transform hover:scale-105 disabled:opacity-60 disabled:cursor-not-allowed glow-on-active active"
                    aria-label={language === 'vi' ? 'Tạo' : 'Generate'}
                    title={language === 'vi' ? 'Tạo (G)' : 'Generate (G)'}
                >
                    {loadingAction ? (
                        <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-black"></div>
                    ) : (
                        <SparklesIcon className="h-8 w-8" />
                    )}
                </button>

                {/* Controls Button */}
                <button onClick={onToggleInspectorPanel} className="flex flex-col items-center justify-center text-neutral-300 hover:text-amber-400 w-24 h-full">
                    <ControlsIcon className="h-6 w-6" />
                    <span className="text-xs mt-1">{language === 'vi' ? 'Điều khiển' : 'Controls'}</span>
                </button>
            </div>
            <FeatureSelectionSheet
                isOpen={isSheetOpen}
                onClose={() => setIsSheetOpen(false)}
                features={features}
                language={language}
                onSelectFeature={(id) => onSelectView({ type: 'feature', id })}
            />
        </>
    );
};