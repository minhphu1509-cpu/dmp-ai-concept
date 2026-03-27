


import React from 'react';
import { Language, AppView } from '../types';
import { DashboardIcon, GalleryIcon, CustomAngleIcon, BookOpenIcon, HistoryIcon, CopilotIcon } from './Icons';

interface SidebarProps {
  language: Language;
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onTogglePromptLibrary: () => void;
  onToggleHistory: () => void;
  onToggleAgent: () => void;
  className?: string;
  isAgentActive?: boolean;
}

const NavButton: React.FC<{ title: string; isActive: boolean; onClick: () => void; children: React.ReactNode; isGlowing?: boolean }> = ({ title, isActive, onClick, children, isGlowing }) => (
    <button
        onClick={onClick}
        title={title}
        className={`w-full flex items-center justify-center p-3 my-1 rounded-lg transition-colors duration-200 ease-in-out ${
            isActive
                ? 'bg-amber-500 text-black shadow-lg'
                : 'text-neutral-400 hover:bg-neutral-800 hover:text-amber-400'
        } ${isGlowing ? 'animate-pulse-glow' : ''}`}
    >
        {children}
    </button>
);


export const Sidebar: React.FC<SidebarProps> = ({ language, activeView, onSelectView, onTogglePromptLibrary, onToggleHistory, onToggleAgent, className, isAgentActive }) => {
    const isViewActive = (viewType: 'gallery' | 'custom-angles' | 'dashboard') => {
        return activeView.type === viewType;
    };

    return (
        <nav className={`w-16 bg-neutral-950 p-2 border-r border-neutral-800 flex flex-col items-center flex-shrink-0 ${className}`}>
            {/* AI Copilot - Now at the top */}
            <NavButton
                title={language === 'vi' ? 'AI Copilot' : 'AI Copilot'}
                isActive={false}
                isGlowing={isAgentActive}
                onClick={onToggleAgent}
            >
                <CopilotIcon className="h-7 w-7" />
            </NavButton>

            <div className="my-2 w-full border-t border-neutral-800"></div>

            {/* Workspace */}
            <NavButton
                title={(language === 'vi' ? 'Thư viện' : 'Gallery') + ' (G)'}
                isActive={isViewActive('gallery')}
                onClick={() => onSelectView({ type: 'gallery' })}
            >
                <GalleryIcon className="h-6 w-6" />
            </NavButton>
            <NavButton
                title={(language === 'vi' ? 'Tùy chỉnh góc chụp' : 'Custom Angles') + ' (C)'}
                isActive={isViewActive('custom-angles')}
                onClick={() => onSelectView({ type: 'custom-angles' })}
            >
                <CustomAngleIcon className="h-6 w-6" />
            </NavButton>
             <NavButton
                title={(language === 'vi' ? 'Thư viện Prompt' : 'Prompt Library') + ' (P)'}
                isActive={false} // It's a modal, not a view
                onClick={onTogglePromptLibrary}
            >
                <BookOpenIcon className="h-6 w-6" />
            </NavButton>
             <NavButton
                title={language === 'vi' ? 'Lịch sử' : 'History'}
                isActive={false}
                onClick={onToggleHistory}
            >
                <HistoryIcon className="h-6 w-6" />
            </NavButton>
            
            <div className="my-2 w-full border-t border-neutral-800"></div>

            {/* Admin */}
            <NavButton
                title={(language === 'vi' ? 'Bảng điều khiển' : 'Dashboard') + ' (D)'}
                isActive={isViewActive('dashboard')}
                onClick={() => onSelectView({ type: 'dashboard' })}
            >
                <DashboardIcon className="h-6 w-6" />
            </NavButton>
            
            {/* AI Assistant is now at the top */}
        </nav>
    );
};