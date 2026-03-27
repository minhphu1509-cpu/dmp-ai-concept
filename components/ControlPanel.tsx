

import React from 'react';
import { Language, AppView } from '../types';
import { DashboardIcon, GalleryIcon, CustomAngleIcon, BookOpenIcon, HomeIcon, XIcon, CubeIcon } from './Icons';

interface MainMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onToggleUserGuide: () => void;
  onToggleLegalModal: () => void;
  onToggleAboutModal: () => void;
  onTogglePromptLibrary: () => void;
}

const NavItem: React.FC<{ title: string; onClick: () => void; children: React.ReactNode; isActive?: boolean }> = ({ title, onClick, children, isActive }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center gap-4 p-3 text-left rounded-lg transition-colors ${isActive ? 'bg-amber-500/20 text-amber-400' : 'text-neutral-300 hover:bg-neutral-800'}`}
    >
        {children}
        <span className="font-semibold">{title}</span>
    </button>
);

export const MainMenuDrawer: React.FC<MainMenuDrawerProps> = ({
  isOpen, onClose, language, activeView, onSelectView, onToggleUserGuide, onToggleLegalModal, onToggleAboutModal, onTogglePromptLibrary
}) => {
  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-50 animate-fade-in md:hidden" onClick={onClose}></div>
      <div className="fixed top-0 left-0 bottom-0 w-4/5 max-w-xs bg-neutral-900 z-[60] flex flex-col shadow-2xl md:hidden" style={{animationName: 'slideInLeft', animationDuration: '0.3s'}}>
          <header className="p-4 flex items-center justify-between border-b border-neutral-800">
              <h2 className="text-lg font-bold text-white">{language === 'vi' ? 'Menu chính' : 'Main Menu'}</h2>
              <button onClick={onClose} className="p-2 rounded-full text-neutral-400 hover:bg-neutral-800"><XIcon className="h-6 w-6" /></button>
          </header>
          <div className="flex-1 p-4 space-y-2 overflow-y-auto">
              <NavItem title={language === 'vi' ? 'Không gian làm việc' : 'Workspace'} onClick={() => onSelectView({ type: 'feature', id: 'concept-art' })} isActive={activeView.type === 'feature'}>
                  <HomeIcon className="h-6 w-6" />
              </NavItem>
              <NavItem title={language === 'vi' ? 'Thư viện' : 'Gallery'} onClick={() => onSelectView({ type: 'gallery' })} isActive={activeView.type === 'gallery'}>
                  <GalleryIcon className="h-6 w-6" />
              </NavItem>
              <NavItem title={language === 'vi' ? 'Tùy chỉnh góc chụp' : 'Custom Angles'} onClick={() => onSelectView({ type: 'custom-angles' })} isActive={activeView.type === 'custom-angles'}>
                  <CustomAngleIcon className="h-6 w-6" />
              </NavItem>
              
              <div className="my-2 w-full border-t border-neutral-800"></div>
              
              <NavItem title={language === 'vi' ? 'Thư viện Prompt' : 'Prompt Library'} onClick={onTogglePromptLibrary}>
                  <BookOpenIcon className="h-6 w-6" />
              </NavItem>
              <NavItem title={language === 'vi' ? 'Hướng dẫn' : 'User Guide'} onClick={onToggleUserGuide}>
                  <BookOpenIcon className="h-6 w-6" />
              </NavItem>
               <NavItem title={language === 'vi' ? 'Pháp lý' : 'Legal'} onClick={onToggleLegalModal}>
                  <CubeIcon className="h-6 w-6" /> 
              </NavItem>
               <NavItem title={language === 'vi' ? 'Về chúng tôi' : 'About'} onClick={onToggleAboutModal}>
                  <CubeIcon className="h-6 w-6" />
              </NavItem>

               <div className="my-2 w-full border-t border-neutral-800"></div>

              <NavItem title={language === 'vi' ? 'Bảng điều khiển' : 'Dashboard'} onClick={() => onSelectView({ type: 'dashboard' })} isActive={activeView.type === 'dashboard'}>
                  <DashboardIcon className="h-6 w-6" />
              </NavItem>
          </div>
      </div>
    </>
  );
};