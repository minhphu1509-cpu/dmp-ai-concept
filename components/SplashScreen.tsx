import React from 'react';
import { Language } from '../types';
import { ArrowRightIcon, FacebookIcon, ZaloIcon, PhotographIcon, HomeIcon, EditIcon, FilmIcon } from './Icons';

interface SplashScreenProps {
  onStart: () => void;
  language: Language;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onStart, language }) => {
  return (
    <div className="h-screen w-screen bg-black text-neutral-200 flex flex-col items-center justify-center font-sans overflow-hidden p-6 relative animate-fade-in">
      {/* Background Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(245,158,11,0.1)_0%,_transparent_70%)]"></div>

      <div className="flex flex-col items-center justify-center text-center z-10">
        {/* Slogan */}
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-widest text-neutral-100 uppercase"
            style={{ textShadow: '0 0 15px rgba(255, 255, 255, 0.1)' }}>
          DMP. AI CONCEPT STUDIO
        </h1>
        <p className="mt-2 text-md md:text-lg text-amber-400 tracking-wider">
          {language === 'vi' ? 'Diễn hoạ Kiến trúc & Chỉnh sửa Ảnh' : 'Architectural Visualization & Photo Edit'}
        </p>
        
        {/* Feature Highlights */}
        <div className="mt-12 w-full max-w-4xl px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
                <div className="flex flex-col items-center gap-2 text-neutral-400 transition-transform hover:scale-105 hover:text-white">
                    <PhotographIcon className="h-8 w-8 text-amber-400" />
                    <span className="text-sm text-center font-medium">{language === 'vi' ? 'Sáng tạo Ảnh AI' : 'AI Image Creation'}</span>
                </div>
                <div className="flex flex-col items-center gap-2 text-neutral-400 transition-transform hover:scale-105 hover:text-white">
                    <HomeIcon className="h-8 w-8 text-amber-400" />
                    <span className="text-sm text-center font-medium">{language === 'vi' ? 'Thiết kế Kiến trúc AI' : 'AI Architectural Design'}</span>
                </div>
                <div className="flex flex-col items-center gap-2 text-neutral-400 transition-transform hover:scale-105 hover:text-white">
                    <EditIcon className="h-8 w-8 text-amber-400" />
                    <span className="text-sm text-center font-medium">{language === 'vi' ? 'Chỉnh sửa Ảnh AI' : 'AI Photo Editing'}</span>
                </div>
                <div className="flex flex-col items-center gap-2 text-neutral-400 transition-transform hover:scale-105 hover:text-white">
                    <FilmIcon className="h-8 w-8 text-amber-400" />
                    <span className="text-sm text-center font-medium">{language === 'vi' ? 'Tạo Video AI' : 'AI Video Generation'}</span>
                </div>
            </div>
        </div>

        {/* Start Button */}
        <div className="mt-12">
          <button 
            onClick={onStart}
            className="w-24 h-24 md:w-28 md:h-28 rounded-full border-2 border-amber-500/50 flex items-center justify-center transition-transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-amber-500/50 animate-pulse-glow"
            aria-label={language === 'vi' ? 'Bắt đầu' : 'Start'}
          >
            <ArrowRightIcon className="w-10 h-10 text-amber-400" />
          </button>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="absolute bottom-0 left-0 right-0 p-4 md:p-6 text-neutral-500 text-xs z-10">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Developer Info */}
            <div className="text-center md:text-left">
                <p>Developed by <strong>DMP AI Dev</strong></p>
                <a href="mailto:minhphu1509@gmail.com" className="hover:text-amber-400 transition-colors">minhphu1509@gmail.com</a>
            </div>
            
            {/* Social Links */}
            <div className="flex items-center gap-4">
                 <a href="https://zalo.me/g/kodwgn037" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors" title="Zalo">
                    <ZaloIcon className="h-5 w-5"/>
                 </a>
                 <a href="https://www.facebook.com/share/g/19YewzZhXo/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors" title="Facebook">
                    <FacebookIcon className="h-6 w-6"/>
                 </a>
            </div>
        </div>
      </footer>
    </div>
  );
};