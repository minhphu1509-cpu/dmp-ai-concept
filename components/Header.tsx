import React, { useState, useEffect, useRef } from 'react';
import { Language } from '../types';
import { MenuIcon, CoffeeIcon, XIcon, ThreeDotsIcon, FacebookIcon, ZaloIcon, BookOpenIcon, QuestionMarkCircleIcon, MagnifyingGlassIcon } from './Icons';

interface HeaderProps {
  appName: { [key in Language]: string };
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onGoHome: () => void;
  onToggleUserGuide: () => void;
  onToggleLegalModal: () => void;
  onToggleAboutModal: () => void;
  onTogglePromptLibrary: () => void;
  onToggleMainMenu: () => void;
  onToggleQuickSearch: () => void;
  isMobile: boolean;
}

export const Header: React.FC<HeaderProps> = ({
    appName, language, onLanguageChange, onGoHome,
    onToggleUserGuide, onToggleLegalModal, onToggleAboutModal,
    onTogglePromptLibrary, onToggleMainMenu, onToggleQuickSearch, isMobile
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCoffeeModalOpen, setIsCoffeeModalOpen] = useState(false);
  const [copyStatus, setCopyStatus] = useState<{id: string, text: string} | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopy = (textToCopy: string, id: string) => {
    navigator.clipboard.writeText(textToCopy).then(() => {
        setCopyStatus({id, text: language === 'vi' ? 'Đã sao chép!' : 'Copied!'});
        setTimeout(() => setCopyStatus(null), 2000);
    }).catch(err => {
        console.error('Failed to copy text: ', err);
        setCopyStatus({id, text: language === 'vi' ? 'Lỗi' : 'Error'});
        setTimeout(() => setCopyStatus(null), 2000);
    });
  };

  return (
    <>
    <header className="relative z-[60] grid grid-cols-2 md:grid-cols-3 items-center p-3 bg-neutral-900/50 border-b border-neutral-800 backdrop-blur-sm shadow-md">
      <div className="flex items-center space-x-2 justify-start">
        {isMobile && (
             <button onClick={onToggleMainMenu} className="p-2 rounded-full text-neutral-300 hover:bg-neutral-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-neutral-900 focus:ring-amber-500" title={language === 'vi' ? 'Mở Menu' : 'Open Menu'}>
                <MenuIcon className="h-6 w-6" />
            </button>
        )}
        <button onClick={onGoHome} className="flex items-center space-x-3" title={language === 'vi' ? 'Trang chủ (H)' : 'Home (H)'}>
            <div className="p-2 bg-amber-500 rounded-md">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16v4m-2-2h4m5 11v4m-2-2h4M12 8a2 2 0 100-4 2 2 0 000 4zM12 12a2 2 0 100-4 2 2 0 000 4z" /></svg>
            </div>
            <span className="font-bold text-lg hidden sm:inline">{appName[language]}</span>
        </button>

        <button 
            onClick={onToggleQuickSearch}
            className="hidden md:flex items-center gap-2 p-2 rounded-md bg-neutral-800 hover:bg-neutral-700 text-neutral-400 transition-colors"
            title={language === 'vi' ? 'Tìm nhanh (Cmd+K)' : 'Quick Find (Cmd+K)'}
        >
            <MagnifyingGlassIcon className="h-5 w-5" />
            <span className="text-sm">{language === 'vi' ? 'Tìm nhanh...' : 'Quick Find...'}</span>
            <kbd className="ml-2 text-xs bg-neutral-700 rounded px-1.5 py-0.5">⌘ K</kbd>
        </button>

        {isMobile && (
            <button
                onClick={onToggleQuickSearch}
                className="p-2 rounded-full text-neutral-300 hover:bg-neutral-700"
                title={language === 'vi' ? 'Tìm kiếm' : 'Search'}
            >
                <MagnifyingGlassIcon className="h-6 w-6" />
            </button>
        )}

        {/* Highlighted Support Button - Mobile */}
        {isMobile && (
            <button 
                onClick={() => setIsCoffeeModalOpen(true)} 
                className="p-2 rounded-full bg-amber-500/20 text-amber-300 animate-pulse-glow"
                title="Donate"
            >
                <CoffeeIcon className="h-6 w-6"/>
            </button>
        )}
        {/* Language Button - Mobile */}
        {isMobile && (
            <button onClick={() => onLanguageChange(language === 'vi' ? 'en' : 'vi')} className="px-3 py-2 text-sm font-semibold border border-neutral-700 rounded-md hover:bg-neutral-800" title={language === 'vi' ? 'Chuyển sang tiếng Anh' : 'Switch to Vietnamese'}>
                {language === 'vi' ? 'EN' : 'VI'}
            </button>
        )}
      </div>
      
      <div className="hidden md:flex justify-center items-center">
        <button onClick={onToggleLegalModal} className="text-sm text-neutral-500 hover:text-white transition-colors cursor-pointer">
            {language === 'vi' ? 'Pháp lý & Bản quyền' : 'Legal & Copyright'}
        </button>
      </div>

      <div className="flex items-center justify-end space-x-2">
            {/* Language Button - Desktop */}
            {!isMobile && (
              <button onClick={() => onLanguageChange(language === 'vi' ? 'en' : 'vi')} className="px-3 py-2 text-sm font-semibold border border-neutral-700 rounded-md hover:bg-neutral-800" title={language === 'vi' ? 'Chuyển sang tiếng Anh' : 'Switch to Vietnamese'}>
                  {language === 'vi' ? 'EN' : 'VI'}
              </button>
            )}

            {/* Help Button - Desktop */}
            {!isMobile && (
                <button 
                    onClick={onToggleUserGuide}
                    className="flex items-center justify-center w-9 h-9 rounded-full bg-neutral-800 text-neutral-300 hover:bg-neutral-700 transition-colors"
                    title={language === 'vi' ? 'Trợ giúp & Hướng dẫn' : 'Help & User Guide'}
                >
                    <QuestionMarkCircleIcon className="h-6 w-6" />
                </button>
            )}
            
            {/* Highlighted Support Button - Desktop */}
            <button 
                onClick={() => setIsCoffeeModalOpen(true)} 
                className="hidden md:flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-amber-500 text-black rounded-full hover:bg-amber-600 transition-colors animate-pulse-glow shadow-lg shadow-amber-500/20"
                title="Donate"
            >
                <CoffeeIcon className="h-5 w-5"/>
                <span>Donate</span>
            </button>

            {/* Facebook Button - Desktop */}
            <a
                href="https://www.facebook.com/share/g/19YewzZhXo/"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:flex items-center justify-center w-9 h-9 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                title={language === 'vi' ? 'Tham gia nhóm Facebook' : 'Join Facebook Group'}
            >
                <FacebookIcon className="h-5 w-5" />
            </a>

            {/* Zalo Button - Desktop */}
            <a
                href="https://zalo.me/g/kodwgn037"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:flex items-center justify-center w-9 h-9 rounded-full bg-blue-500 text-white hover:bg-blue-600 transition-colors"
                title={language === 'vi' ? 'Tham gia nhóm Zalo' : 'Join Zalo Group'}
            >
                <ZaloIcon className="h-5 w-5" />
            </a>

            {!isMobile && (
                <div className="relative" ref={menuRef}>
                    <button onClick={() => setIsMenuOpen(p => !p)} className="p-2 rounded-full hover:bg-neutral-800" title={language === 'vi' ? 'Tùy chọn khác' : 'More options'}>
                        <ThreeDotsIcon className="h-6 w-6"/>
                    </button>
                    {isMenuOpen && (
                        <div className="absolute top-full right-0 mt-2 w-48 bg-neutral-800 rounded-md shadow-lg z-50 animate-fade-in" style={{animationDuration: '0.15s'}}>
                            <a onClick={() => { onToggleUserGuide(); setIsMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-neutral-200 hover:bg-neutral-700 cursor-pointer">{language === 'vi' ? 'Hướng dẫn' : 'User Guide'}</a>
                            <a onClick={() => { onToggleLegalModal(); setIsMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-neutral-200 hover:bg-neutral-700 cursor-pointer">{language === 'vi' ? 'Pháp lý' : 'Legal'}</a>
                            <a onClick={() => { onToggleAboutModal(); setIsMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-neutral-200 hover:bg-neutral-700 cursor-pointer">{language === 'vi' ? 'Về chúng tôi' : 'About'}</a>
                        </div>
                    )}
                </div>
            )}
      </div>
    </header>
    
    {isCoffeeModalOpen && (
        <div className="fixed inset-0 bg-black/70 z-[100] flex items-center justify-center p-4 animate-fade-in" onClick={() => setIsCoffeeModalOpen(false)}>
            <div className="bg-neutral-800 p-6 rounded-lg max-w-md w-full text-center" onClick={e => e.stopPropagation()}>
                <h3 className="text-lg font-bold text-white mb-2">Donate</h3>
                <p className="text-sm text-neutral-400 mb-4">{language === 'vi' ? 'Nếu bạn thấy ứng dụng này hữu ích, hãy mời tôi một ly cà phê!' : 'If you find this app useful, consider buying me a coffee!'}</p>
                <div className="space-y-4">
                    <div>
                        <p className="text-xs text-neutral-500 mb-1 text-left">Momo</p>
                        <div className="flex items-center justify-between bg-neutral-700 p-2 rounded-md">
                            <span className="font-mono text-sm">0766771509</span>
                             <button onClick={() => handleCopy('0766771509', 'momo')} className="px-3 py-1 text-xs bg-amber-600 rounded w-20 text-center">
                                {copyStatus?.id === 'momo' ? copyStatus.text : (language === 'vi' ? 'Sao chép' : 'Copy')}
                             </button>
                        </div>
                    </div>
                    <div>
                        <p className="text-xs text-neutral-500 mb-1 text-left">{language === 'vi' ? 'Chuyển khoản Ngân hàng' : 'Bank Transfer'}</p>
                        <div className="bg-neutral-700 p-3 rounded-md text-left text-sm">
                           <div className="flex gap-4 items-center">
                                <div className="flex-1 space-y-2">
                                     <div className="flex justify-between items-center">
                                        <span className="text-neutral-400">{language === 'vi' ? 'Ngân hàng' : 'Bank'}:</span>
                                        <span className="font-semibold">Techcombank</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-neutral-400">{language === 'vi' ? 'Chủ TK' : 'Account Name'}:</span>
                                        <span className="font-semibold">Đồng Minh Phú</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-neutral-400">STK:</span>
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono font-semibold">554646686868</span>
                                             <button onClick={() => handleCopy('554646686868', 'bank')} className="px-2 py-1 text-xs bg-amber-600 rounded">
                                                 {copyStatus?.id === 'bank' ? copyStatus.text : (language === 'vi' ? 'Sao chép' : 'Copy')}
                                             </button>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex-shrink-0">
                                    <img 
                                        src="https://api.vietqr.io/image/970407-554646686868-compact2.png" 
                                        alt="QR Code for Bank Transfer" 
                                        className="w-24 h-24 rounded-md bg-white p-1"
                                    />
                                </div>
                           </div>
                        </div>
                    </div>
                     <div>
                        <p className="text-xs text-neutral-500 mb-1 text-left">PayPal</p>
                        <div className="flex items-center justify-between bg-neutral-700 p-2 rounded-md">
                            <span className="font-mono text-sm">minhphu1509@gmail.com</span>
                             <button onClick={() => handleCopy('minhphu1509@gmail.com', 'paypal')} className="px-3 py-1 text-xs bg-amber-600 rounded w-20 text-center">
                                {copyStatus?.id === 'paypal' ? copyStatus.text : (language === 'vi' ? 'Sao chép' : 'Copy')}
                             </button>
                        </div>
                    </div>
                </div>
                <button onClick={() => setIsCoffeeModalOpen(false)} className="mt-6 text-sm text-neutral-500 hover:text-white">{language === 'vi' ? 'Đóng' : 'Close'}</button>
            </div>
        </div>
    )}
    </>
  );
};
