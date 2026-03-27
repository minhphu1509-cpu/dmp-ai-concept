import React, { useRef, useEffect, useState, useCallback } from 'react';
import { SelectionRect, Language } from '../types';
import { UploadIcon, CameraIcon } from './Icons';

interface ReferenceImageEditorProps {
  language: Language;
  referenceImage: File | null;
  onReferenceImageChange: (file: File | null) => void;
  selection: SelectionRect | null;
  onSelectionChange: (rect: SelectionRect | null) => void;
  prompt: string;
  onPromptChange: (prompt: string) => void;
  onOpenCamera: () => void;
}

type InteractionMode = 'idle' | 'drawing' | 'moving' | 'resizing';
type ResizeHandle = 'tl' | 't' | 'tr' | 'l' | 'r' | 'bl' | 'b' | 'br';

const HANDLES: ResizeHandle[] = ['tl', 't', 'tr', 'l', 'r', 'bl', 'b', 'br'];

export const ReferenceImageEditor: React.FC<ReferenceImageEditorProps> = ({
  language,
  referenceImage,
  onReferenceImageChange,
  selection,
  onSelectionChange,
  prompt,
  onPromptChange,
  onOpenCamera,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [interactionMode, setInteractionMode] = useState<InteractionMode>('idle');
  const [activeHandle, setActiveHandle] = useState<ResizeHandle | null>(null);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const initialRectOnDrag = useRef<SelectionRect | null>(null);
  const [localSelection, setLocalSelection] = useState<SelectionRect | null>(selection);

  useEffect(() => {
    setLocalSelection(selection);
  }, [selection]);

  const getMousePos = (e: MouseEvent | React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handleInteractionStart = useCallback((e: React.MouseEvent, type: 'move' | 'resize', handle?: ResizeHandle) => {
    e.stopPropagation();
    const pos = getMousePos(e);
    dragStartPos.current = pos;
    initialRectOnDrag.current = localSelection;

    if (type === 'resize' && handle) {
        setInteractionMode('resizing');
        setActiveHandle(handle);
    } else if (type === 'move') {
        setInteractionMode('moving');
    }
  }, [localSelection]);

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (!referenceImage) return;
    const pos = getMousePos(e);
    setInteractionMode('drawing');
    dragStartPos.current = pos;
    setLocalSelection(null);
    onSelectionChange(null);
    onPromptChange('');
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (interactionMode === 'idle' || !containerRef.current) return;
    const pos = getMousePos(e);
    const dx = pos.x - dragStartPos.current.x;
    const dy = pos.y - dragStartPos.current.y;
    const containerWidth = containerRef.current.clientWidth;
    const containerHeight = containerRef.current.clientHeight;

    const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(val, max));

    if (interactionMode === 'drawing') {
        const rect: SelectionRect = {
            x: Math.min(dragStartPos.current.x, pos.x),
            y: Math.min(dragStartPos.current.y, pos.y),
            width: Math.abs(pos.x - dragStartPos.current.x),
            height: Math.abs(pos.y - dragStartPos.current.y),
            sourceWidth: containerWidth,
            sourceHeight: containerHeight,
        };
        setLocalSelection(rect);
    } else if (interactionMode === 'moving' && initialRectOnDrag.current) {
        const newX = clamp(initialRectOnDrag.current.x + dx, 0, containerWidth - initialRectOnDrag.current.width);
        const newY = clamp(initialRectOnDrag.current.y + dy, 0, containerHeight - initialRectOnDrag.current.height);
        setLocalSelection({ ...initialRectOnDrag.current, x: newX, y: newY });
    } else if (interactionMode === 'resizing' && initialRectOnDrag.current && activeHandle) {
        let { x, y, width, height } = initialRectOnDrag.current;
        if (activeHandle.includes('l')) { x = clamp(x + dx, 0, x + width); width -= dx; }
        if (activeHandle.includes('r')) { width = clamp(width + dx, 0, containerWidth - x); }
        if (activeHandle.includes('t')) { y = clamp(y + dy, 0, y + height); height -= dy; }
        if (activeHandle.includes('b')) { height = clamp(height + dy, 0, containerHeight - y); }

        if (width < 0) { x += width; width = -width; }
        if (height < 0) { y += height; height = -height; }

        setLocalSelection({ ...initialRectOnDrag.current, x, y, width, height });
    }
  }, [interactionMode, activeHandle]);

  const handleMouseUp = useCallback(() => {
    if (interactionMode === 'idle') return;
    
    if (localSelection && (localSelection.width < 10 || localSelection.height < 10)) {
        onSelectionChange(null);
        setLocalSelection(null);
    } else {
        onSelectionChange(localSelection);
    }

    setInteractionMode('idle');
    setActiveHandle(null);
  }, [interactionMode, localSelection, onSelectionChange]);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  const handleRemoveImage = () => {
      onReferenceImageChange(null);
      onSelectionChange(null);
      onPromptChange('');
  };
  
  const getHandleCursor = (handle: ResizeHandle) => {
    switch (handle) {
      case 'tl': case 'br': return 'nwse-resize';
      case 'tr': case 'bl': return 'nesw-resize';
      case 't': case 'b': return 'ns-resize';
      case 'l': case 'r': return 'ew-resize';
      default: return 'default';
    }
  };


  if (!referenceImage) {
    return (
        <div className="w-full border-2 border-dashed border-neutral-700 rounded-lg flex items-center justify-center p-2 text-center gap-2">
            <input
            type="file"
            ref={inputRef}
            className="hidden"
            accept="image/*"
            onChange={(e) => onReferenceImageChange(e.target.files ? e.target.files[0] : null)}
            />
            <button onClick={() => inputRef.current?.click()} className="flex-1 text-neutral-400 text-sm flex items-center justify-center p-2 hover:bg-neutral-800 rounded-md transition-colors">
                <UploadIcon className="h-5 w-5 mr-2" />
                <span>{language === 'vi' ? 'Tải ảnh tham chiếu' : 'Upload Style Reference'}</span>
            </button>
            <div className="w-px h-6 bg-neutral-700"></div>
            <button onClick={onOpenCamera} className="p-2 text-neutral-400 hover:bg-neutral-800 rounded-md transition-colors" title={language === 'vi' ? 'Chụp ảnh' : 'Take Photo'}>
                <CameraIcon className="h-5 w-5" />
            </button>
      </div>
    );
  }

  const imageUrl = URL.createObjectURL(referenceImage);

  return (
    <div 
        ref={containerRef} 
        className="relative group w-full select-none cursor-crosshair"
        onMouseDown={handleCanvasMouseDown}
    >
        <img
            ref={imageRef}
            src={imageUrl}
            alt={language === 'vi' ? 'Ảnh tham chiếu' : 'Reference image'}
            className="w-full rounded-md"
            draggable={false}
        />
        <button
            onClick={handleRemoveImage}
            className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 group-hover:opacity-100 opacity-0 transition-opacity z-20"
            title={language === 'vi' ? 'Xóa ảnh' : 'Remove image'}
            onMouseDown={(e) => e.stopPropagation()}
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>

        {localSelection && (
             <div 
                className="absolute border-2 border-dashed border-amber-500 z-10" 
                style={{ 
                    left: localSelection.x, 
                    top: localSelection.y,
                    width: localSelection.width,
                    height: localSelection.height,
                    cursor: 'move',
                }}
                onMouseDown={(e) => handleInteractionStart(e, 'move')}
             >
                <textarea
                    value={prompt}
                    onChange={(e) => onPromptChange(e.target.value)}
                    placeholder={language === 'vi' ? 'Mô tả phần đã chọn...' : 'Describe selected part...'}
                    className="w-full h-full p-2 bg-black/70 text-white placeholder-gray-300 rounded-sm resize-none focus:outline-none focus:border-amber-400 text-sm"
                    onClick={(e) => e.stopPropagation()} 
                    onMouseDown={(e) => e.stopPropagation()}
                />
                {HANDLES.map(handle => (
                    <div
                        key={handle}
                        className="absolute bg-white border border-neutral-900 rounded-full"
                        style={{
                            top: handle.includes('t') ? -5 : handle.includes('b') ? 'auto' : '50%',
                            bottom: handle.includes('b') ? -5 : 'auto',
                            left: handle.includes('l') ? -5 : handle.includes('r') ? 'auto' : '50%',
                            right: handle.includes('r') ? -5 : 'auto',
                            transform: `translate(${handle.includes('l') || handle.includes('r') ? 0 : -50}%, ${handle.includes('t') || handle.includes('b') ? 0 : -50}%)`,
                            width: 10,
                            height: 10,
                            cursor: getHandleCursor(handle),
                        }}
                        onMouseDown={(e) => handleInteractionStart(e, 'resize', handle)}
                    />
                ))}
            </div>
        )}
    </div>
  )
};
