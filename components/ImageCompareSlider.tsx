import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Language } from '../types';

interface ImageCompareSliderProps {
  beforeSrc: string;
  afterSrc: string;
  language: Language;
}

export const ImageCompareSlider: React.FC<ImageCompareSliderProps> = ({ beforeSrc, afterSrc, language }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef({ x: 0, y: 0 });
  
  const handleSliderMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percent = (x / rect.width) * 100;
    setSliderPosition(percent);
  }, []);

  const handleSliderMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
    handleSliderMove(e.clientX);
  };
  
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging) {
      handleSliderMove(e.clientX);
    }
    if (isPanning) {
      const dx = e.clientX - panStart.current.x;
      const dy = e.clientY - panStart.current.y;
      setTransform(prev => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
      panStart.current = { x: e.clientX, y: e.clientY };
    }
  }, [isDragging, isPanning, handleSliderMove]);
  
  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsPanning(false);
  }, []);
  
  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);
  
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const scaleAmount = 0.1;
    const newScale = e.deltaY < 0 ? Math.min(5, transform.scale * (1 + scaleAmount)) : Math.max(1, transform.scale / (1 + scaleAmount));
    
    if (newScale <= 1) {
      setTransform({ scale: 1, x: 0, y: 0 });
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      const scaleRatio = newScale / transform.scale;
      const newX = mouseX - (mouseX - transform.x) * scaleRatio;
      const newY = mouseY - (mouseY - transform.y) * scaleRatio;
      setTransform({ scale: newScale, x: newX, y: newY });
    }
  };
  
  const handlePanStart = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || isDragging) return;
    if (transform.scale > 1) {
        e.preventDefault();
        setIsPanning(true);
        panStart.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handleDoubleClick = () => {
    setTransform({ scale: 1, x: 0, y: 0 });
  };
  
  return (
    <div 
        ref={containerRef} 
        className="w-full h-full relative overflow-hidden select-none bg-neutral-900/50 rounded-md"
        onWheel={handleWheel}
        onMouseDown={handlePanStart}
        onDoubleClick={handleDoubleClick}
        style={{ cursor: isPanning ? 'grabbing' : transform.scale > 1 ? 'grab' : 'default' }}
    >
      <div 
        className="relative w-full h-full origin-top-left" 
        style={{ transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})` }}
      >
        <div className="w-full h-full flex items-center justify-center">
            {/* After Image (Base) */}
            <img src={afterSrc} alt="After" className="max-w-full max-h-full object-contain" draggable={false} />

            {/* Before Image (Clipped) */}
            <div 
              className="absolute top-0 left-0 w-full h-full overflow-hidden" 
              style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
            >
              <div className="w-full h-full flex items-center justify-center">
                 <img src={beforeSrc} alt="Before" className="max-w-full max-h-full object-contain" draggable={false} />
              </div>
            </div>
        </div>

        {/* Slider */}
        <div 
          className="absolute top-0 bottom-0 w-1 bg-white/50 cursor-ew-resize group z-10" 
          style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
          onMouseDown={handleSliderMouseDown}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -left-4 w-9 h-9 rounded-full bg-white/80 border-2 border-neutral-900 flex items-center justify-center shadow-md transition-transform group-hover:scale-110">
            <svg className="w-5 h-5 text-neutral-900" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4" /></svg>
          </div>
        </div>
      </div>
        
        {/* Labels */}
        <div className="absolute top-2 left-2 px-2 py-1 bg-black/60 text-white text-xs font-bold rounded pointer-events-none">
            {language === 'vi' ? 'TRƯỚC' : 'BEFORE'}
        </div>
        <div className="absolute top-2 right-2 px-2 py-1 bg-black/60 text-white text-xs font-bold rounded pointer-events-none">
            {language === 'vi' ? 'SAU' : 'AFTER'}
        </div>
    </div>
  );
};
