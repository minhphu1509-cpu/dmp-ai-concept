import React, { useRef, useEffect } from 'react';
import { Language, Feature, AppView } from '../types';
import { FeatureIcon } from './Icons';

interface ToolsNavbarProps {
  language: Language;
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  features: Feature[];
}

export const ToolsNavbar: React.FC<ToolsNavbarProps> = ({ language, activeView, onSelectView, features }) => {
  const isFeatureActive = (featureId: string) => {
    return activeView.type === 'feature' && activeView.id === featureId;
  };
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = navRef.current;
    if (element) {
      const onWheel = (e: WheelEvent) => {
        if (e.deltaY === 0) return;
        e.preventDefault();
        element.scrollTo({
          left: element.scrollLeft + e.deltaY,
          behavior: 'smooth'
        });
      };
      element.addEventListener('wheel', onWheel, { passive: false });
      return () => element.removeEventListener('wheel', onWheel);
    }
  }, []);

  return (
    <nav className="bg-black/20 border-b border-neutral-800 shadow-sm relative z-10">
        <div ref={navRef} className="flex items-center space-x-2 p-2 overflow-x-auto whitespace-nowrap"
             style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {features.map((feature) => (
            <button
              key={feature.id}
              onClick={() => onSelectView({ type: 'feature', id: feature.id })}
              className={`flex-shrink-0 flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ease-in-out ${
                isFeatureActive(feature.id)
                  ? 'bg-amber-500 text-black font-semibold shadow-md'
                  : 'text-neutral-300 hover:bg-neutral-800/60'
              }`}
            >
              <FeatureIcon id={feature.id} className="h-5 w-5" />
              <span>{feature[`name_${language}`]}</span>
            </button>
          ))}
        </div>
        <style>{`
            div::-webkit-scrollbar {
                display: none;
            }
        `}</style>
    </nav>
  );
};