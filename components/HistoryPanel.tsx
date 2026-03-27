import React from 'react';
import { HistoryState, Language } from '../types';
import { HistoryIcon, FeatureIcon } from './Icons';

interface HistoryPanelProps {
  language: Language;
  isOpen: boolean;
  onClose: () => void;
  history: HistoryState[];
  currentIndex: number;
  onRevert: (index: number) => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  language,
  isOpen,
  onClose,
  history,
  currentIndex,
  onRevert,
}) => {
  if (!isOpen) return null;

  return (
    <aside className="absolute left-0 md:left-16 top-0 bottom-0 w-full max-w-sm md:w-72 bg-neutral-900/80 backdrop-blur-md border-r border-neutral-800 flex flex-col z-30 animate-fade-in">
      <header className="flex items-center justify-between p-4 border-b border-neutral-800 flex-shrink-0">
        <div className="flex items-center gap-3">
          <HistoryIcon className="h-6 w-6 text-amber-400" />
          <h2 className="text-lg font-bold text-white">{language === 'vi' ? 'Lịch sử thao tác' : 'History'}</h2>
        </div>
        <button onClick={onClose} className="text-neutral-400 hover:text-white text-2xl font-bold">&times;</button>
      </header>
      
      <div className="flex-1 overflow-y-auto">
        {history.length > 1 ? (
          <ul className="flex flex-col-reverse p-2">
            {history.slice(1).map((state, index) => {
              const actualIndex = index + 1;
              const isActive = actualIndex === currentIndex;
              return (
                <li key={state.id}>
                  <button
                    onClick={() => onRevert(actualIndex)}
                    className={`w-full text-left p-3 my-1 rounded-md transition-colors ${
                      isActive ? 'bg-amber-500/20' : 'hover:bg-neutral-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                        <div className="flex-shrink-0 bg-neutral-800 p-2 rounded-md">
                            <FeatureIcon id={state.featureId} className="h-5 w-5 text-neutral-300"/>
                        </div>
                        <div>
                            <p className={`font-semibold text-sm ${isActive ? 'text-white' : 'text-neutral-300'}`}>{state.action}</p>
                            <p className="text-xs text-neutral-400">{new Date(state.timestamp).toLocaleTimeString()}</p>
                        </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
             <div className="flex items-center justify-center h-full text-center text-neutral-500 px-4">
                <p>{language === 'vi' ? 'Lịch sử sẽ được ghi lại ở đây khi bạn thực hiện các thay đổi.' : 'History will be recorded here as you make changes.'}</p>
            </div>
        )}
      </div>
    </aside>
  );
};