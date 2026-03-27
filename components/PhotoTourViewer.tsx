import React, { useState, useMemo, useEffect } from 'react';
import { Language } from '../types';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons';

interface PhotoTourViewerProps {
  images: File[];
  language: Language;
}

export const PhotoTourViewer: React.FC<PhotoTourViewerProps> = ({ images, language }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const imageUrls = useMemo(() => images.map(file => URL.createObjectURL(file)), [images]);

  useEffect(() => {
    // Revoke object URLs on cleanup
    return () => {
      imageUrls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [imageUrls]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };
  
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setCurrentIndex(Number(e.target.value));
  }

  if (images.length === 0) {
      return null;
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-black p-4 gap-4">
      <div className="flex-1 w-full relative flex items-center justify-center">
        <img
          src={imageUrls[currentIndex]}
          alt={`Frame ${currentIndex + 1}`}
          className="max-w-full max-h-full object-contain transition-opacity duration-300 animate-fade-in"
          key={currentIndex}
        />
         {images.length > 1 && (
            <>
              <button onClick={handlePrev} className="absolute left-4 top-1/2 -translate-y-1/2 z-10 p-2 bg-black/40 rounded-full text-white hover:bg-black/60 transition-colors">
                <ChevronLeftIcon className="h-6 w-6" />
              </button>
              <button onClick={handleNext} className="absolute right-4 top-1/2 -translate-y-1/2 z-10 p-2 bg-black/40 rounded-full text-white hover:bg-black/60 transition-colors">
                <ChevronRightIcon className="h-6 w-6" />
              </button>
            </>
          )}
      </div>
      <div className="w-full max-w-2xl flex-shrink-0 bg-neutral-900/50 p-3 rounded-lg">
        <div className="flex items-center justify-center gap-4">
          <button onClick={handlePrev} className="px-4 py-2 bg-neutral-800 rounded-md hover:bg-neutral-700 font-semibold" disabled={images.length <= 1}>
            {language === 'vi' ? 'Trước' : 'Prev'}
          </button>
          <div className="flex-1 flex items-center gap-2">
            <input 
                type="range"
                min="0"
                max={images.length - 1}
                value={currentIndex}
                onChange={handleSliderChange}
                className="w-full h-2 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                disabled={images.length <= 1}
            />
            <span className="text-sm text-neutral-300 w-24 text-center font-mono">
                {language === 'vi' ? 'Khung' : 'Frame'} {currentIndex + 1} / {images.length}
            </span>
          </div>
          <button onClick={handleNext} className="px-4 py-2 bg-neutral-800 rounded-md hover:bg-neutral-700 font-semibold" disabled={images.length <= 1}>
            {language === 'vi' ? 'Sau' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
};
