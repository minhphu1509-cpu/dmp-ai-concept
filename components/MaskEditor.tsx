
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { MaskingSettings, MaskTool, SelectionRect, Language, Feature, ScaleReference } from '../types';
import { UndoIcon, RedoIcon, UploadIcon, XIcon, CameraIcon, SparklesIcon, RulerIcon } from './Icons';
import { geminiService } from '../services/geminiService';

interface MaskEditorProps {
  feature?: Feature;
  imageFile: File;
  settings: MaskingSettings;
  onSettingsChange: (settings: MaskingSettings) => void;
  onMaskChange: (dataUrl: string | null) => void;
  activeTool: MaskTool;
  onActiveToolChange: (tool: MaskTool) => void;
  onImageCropped: (file: File | null) => void;
  prompt: string;
  onPromptChange: (prompt: string) => void;
  language: Language;
  promptPlaceholder?: string;
  onImageFilesChange: (files: File[]) => void;
  onOpenCamera: () => void;
  scaleReference: ScaleReference | null;
  onScaleReferenceChange: (scale: ScaleReference | null) => void;
}

type HistoryState = { tool: MaskTool; data: ImageData | SelectionRect | null };
type InteractionMode = 'idle' | 'drawing' | 'moving' | 'resizing' | 'measuring';
type ResizeHandle = 'tl' | 't' | 'tr' | 'l' | 'r' | 'bl' | 'b' | 'br';

const HANDLES: ResizeHandle[] = ['tl', 't', 'tr', 'l', 'r', 'bl', 'b', 'br'];

const dataURLtoFile = (dataurl: string, filename: string): File => {
    const arr = dataurl.split(',');
    const mimeMatch = arr[0].match(/:(.*?);/);
    if (!mimeMatch) throw new Error('Invalid data URL');
    const mime = mimeMatch[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while(n--){
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, {type:mime});
}

// Flood fill algorithm for Magic Wand
const floodFill = (imageData: ImageData, startPos: {x: number, y: number}, tolerance: number): ImageData => {
    const { width, height, data } = imageData;
    const stack = [startPos];
    const visited = new Uint8Array(width * height);
    const maskImageData = new ImageData(width, height);
    const maskData = maskImageData.data;
    
    const startIdx = (Math.round(startPos.y) * width + Math.round(startPos.x)) * 4;
    const startR = data[startIdx];
    const startG = data[startIdx + 1];
    const startB = data[startIdx + 2];

    const isColorSimilar = (r: number, g: number, b: number) => {
        const diff = Math.sqrt(Math.pow(r - startR, 2) + Math.pow(g - startG, 2) + Math.pow(b - startB, 2));
        return diff <= tolerance;
    };
    
    while (stack.length) {
        const { x, y } = stack.pop()!;
        const currentX = Math.round(x);
        const currentY = Math.round(y);
        
        if (currentX < 0 || currentX >= width || currentY < 0 || currentY >= height) continue;

        const visitedIdx = currentY * width + currentX;
        if (visited[visitedIdx]) continue;
        
        const dataIdx = visitedIdx * 4;
        const r = data[dataIdx];
        const g = data[dataIdx + 1];
        const b = data[dataIdx + 2];
        
        if (isColorSimilar(r, g, b)) {
            maskData[dataIdx] = 239;     // R
            maskData[dataIdx + 1] = 68;  // G
            maskData[dataIdx + 2] = 68;  // B
            maskData[dataIdx + 3] = 255; // A (full opacity)
            
            visited[visitedIdx] = 1;
            
            stack.push({ x: currentX + 1, y: currentY });
            stack.push({ x: currentX - 1, y: currentY });
            stack.push({ x: currentX, y: currentY + 1 });
            stack.push({ x: currentX, y: currentY - 1 });
        }
    }
    return maskImageData;
};


export const MaskEditor: React.FC<MaskEditorProps> = ({ 
    feature, imageFile, settings, onSettingsChange, onMaskChange, activeTool, onActiveToolChange, onImageCropped,
    prompt, onPromptChange, language, promptPlaceholder, onImageFilesChange, onOpenCamera, scaleReference, onScaleReferenceChange
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawingCanvasRef = useRef<HTMLCanvasElement>(null);
  const interactionCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [history, setHistory] = useState<HistoryState[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [currentSelection, setCurrentSelection] = useState<SelectionRect | null>(null);
  const [cropRect, setCropRect] = useState<SelectionRect | null>(null);
  const [displayState, setDisplayState] = useState({ src: '', isCropped: false });
  const [isAiMasking, setIsAiMasking] = useState(false);
  
  const [interactionMode, setInteractionMode] = useState<InteractionMode>('idle');
  const [activeHandle, setActiveHandle] = useState<ResizeHandle | null>(null);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const initialRectOnDrag = useRef<SelectionRect | null>(null);
  const lassoPoints = useRef<{x: number, y: number}[]>([]);
  
  const imageTransform = useRef({ scale: 1, offsetX: 0, offsetY: 0, scaledWidth: 0, scaledHeight: 0 });

  const getCanvasContext = (canvas: HTMLCanvasElement | null) => canvas?.getContext('2d');

  const createEmptyImageData = useCallback(() => {
    const ctx = getCanvasContext(drawingCanvasRef.current);
    if (!ctx || !drawingCanvasRef.current) return null;
    return ctx.createImageData(drawingCanvasRef.current.width, drawingCanvasRef.current.height);
  }, []);

  const resetHistory = useCallback((tool: MaskTool) => {
      const initialData = (tool === 'rectangle' || tool === 'crop') ? null : createEmptyImageData();
      if (drawingCanvasRef.current) {
         setHistory([{ tool, data: initialData }]);
         setHistoryIndex(0);
      }
  }, [createEmptyImageData]);

  const recordHistory = useCallback((data: ImageData | SelectionRect | null) => {
      if (activeTool === 'crop' || activeTool === 'measure') return; // Don't record history for crop/measure tool interactions
      const newState: HistoryState = { tool: activeTool, data };
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(newState);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
  }, [activeTool, history, historyIndex]);

  // Effect to manage UI state when the tool changes, without destroying history.
  useEffect(() => {
    // When the active tool is not 'rectangle', clear the selection UI.
    if (activeTool !== 'rectangle') {
        setCurrentSelection(null);
    }
    // When the active tool is not 'crop', clear the crop rectangle UI.
    if (activeTool !== 'crop') {
        setCropRect(null);
    }
    if (activeTool !== 'measure') {
        onScaleReferenceChange(null);
    }
  }, [activeTool, onScaleReferenceChange]);

  const updateMaskFromBrushCanvas = useCallback(() => {
    if (!drawingCanvasRef.current) {
      onMaskChange(null);
      return;
    }
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = drawingCanvasRef.current.width;
    maskCanvas.height = drawingCanvasRef.current.height;
    const maskCtx = maskCanvas.getContext('2d');
    if (maskCtx) {
      maskCtx.drawImage(drawingCanvasRef.current, 0, 0);
      const imageData = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
      const data = imageData.data;
      let hasMask = false;
      for (let i = 0; i < data.length; i += 4) {
        const alpha = data[i + 3];
        if (alpha > 0) {
          hasMask = true;
          data[i] = 255; data[i + 1] = 255; data[i + 2] = 255; data[i+3] = 255;
        } else {
          data[i] = 0; data[i+1] = 0; data[i+2] = 0; data[i+3] = 255;
        }
      }
      if (hasMask) {
        maskCtx.putImageData(imageData, 0, 0);
        onMaskChange(maskCanvas.toDataURL('image/png'));
      } else {
        onMaskChange(null);
      }
    }
  }, [onMaskChange]);

  const generateMaskFromSelection = useCallback((rect: SelectionRect | null) => {
    if (!rect || !drawingCanvasRef.current) {
        onMaskChange(null);
        return;
    }
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = drawingCanvasRef.current.width;
    maskCanvas.height = drawingCanvasRef.current.height;
    const maskCtx = maskCanvas.getContext('2d');
    if (maskCtx) {
        maskCtx.fillStyle = 'black';
        maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);
        maskCtx.fillStyle = 'white';
        maskCtx.fillRect(rect.x, rect.y, rect.width, rect.height);
        onMaskChange(maskCanvas.toDataURL('image/png'));
    }
  }, [onMaskChange]);
  
  useEffect(() => {
    if (historyIndex < 0 || !history[historyIndex]) return;

    const stateToRestore = history[historyIndex];
    const drawingCtx = getCanvasContext(drawingCanvasRef.current);
    if (!drawingCtx || !drawingCanvasRef.current) return;

    drawingCtx.clearRect(0, 0, drawingCanvasRef.current.width, drawingCanvasRef.current.height);
    
    if (stateToRestore.tool !== 'rectangle' && stateToRestore.data) {
      setCurrentSelection(null);
      drawingCtx.putImageData(stateToRestore.data as ImageData, 0, 0);
      updateMaskFromBrushCanvas();
    } else if (stateToRestore.tool === 'rectangle') {
      const rect = stateToRestore.data as SelectionRect | null;
      setCurrentSelection(rect);
      generateMaskFromSelection(rect);
    } else {
      setCurrentSelection(null);
      onMaskChange(null);
    }
  }, [historyIndex, history, generateMaskFromSelection, updateMaskFromBrushCanvas, onMaskChange]);


  const resizeAndDrawImage = useCallback((src: string) => {
    const image = new Image();
    image.src = src;
    image.onload = () => {
        const imageCtx = getCanvasContext(imageCanvasRef.current);
        const container = containerRef.current;
        if (imageCtx && imageCanvasRef.current && drawingCanvasRef.current && container) {
            const canvasWidth = container.clientWidth;
            const canvasHeight = container.clientHeight;
            const hRatio = canvasWidth / image.width;
            const vRatio = canvasHeight / image.height;
            const ratio = Math.min(hRatio, vRatio);
            const scaledWidth = image.width * ratio;
            const scaledHeight = image.height * ratio;
            const centerShift_x = (canvasWidth - scaledWidth) / 2;
            const centerShift_y = (canvasHeight - scaledHeight) / 2;
            
            imageTransform.current = { scale: ratio, offsetX: centerShift_x, offsetY: centerShift_y, scaledWidth, scaledHeight };
            
            [imageCanvasRef.current, drawingCanvasRef.current, interactionCanvasRef.current!].forEach(canvas => {
                canvas.width = canvasWidth;
                canvas.height = canvasHeight;
            });
            
            imageCtx.drawImage(image, 0, 0, image.width, image.height, centerShift_x, centerShift_y, scaledWidth, scaledHeight);
            
            resetHistory(activeTool);
        }
    };
  }, [activeTool, resetHistory]);

  useEffect(() => {
    const newSrc = URL.createObjectURL(imageFile);
    setDisplayState({ src: newSrc, isCropped: false });
    onImageCropped(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageFile]);
  
  useEffect(() => {
    resizeAndDrawImage(displayState.src);
    const handleResize = () => resizeAndDrawImage(displayState.src);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [resizeAndDrawImage, displayState.src]);
  
  const getMousePos = (e: React.MouseEvent | MouseEvent) => {
    const rect = drawingCanvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const startRectangleInteraction = useCallback((e: React.MouseEvent, handle?: ResizeHandle) => {
    e.stopPropagation();
    const pos = getMousePos(e);
    dragStartPos.current = pos;
    const rectToDrag = activeTool === 'crop' ? cropRect : currentSelection;
    initialRectOnDrag.current = rectToDrag;

    if (handle) {
      setInteractionMode('resizing');
      setActiveHandle(handle);
    } else {
      setInteractionMode('moving');
    }
  }, [currentSelection, cropRect, activeTool]);

  const handleMagicWandClick = useCallback(async (pos: {x: number, y: number}) => {
    const imageCtx = getCanvasContext(imageCanvasRef.current);
    const drawingCtx = getCanvasContext(drawingCanvasRef.current);
    if (!imageCtx || !imageCanvasRef.current || !drawingCtx || !drawingCanvasRef.current) return;

    setIsAiMasking(true);
    
    await new Promise(resolve => setTimeout(resolve, 50));
    
    try {
        const imageData = imageCtx.getImageData(0, 0, imageCanvasRef.current.width, imageCanvasRef.current.height);
        const maskImageData = floodFill(imageData, pos, settings.magicWandTolerance);
        
        drawingCtx.putImageData(maskImageData, 0, 0);
        
        recordHistory(drawingCtx.getImageData(0, 0, drawingCanvasRef.current.width, drawingCanvasRef.current.height));
        updateMaskFromBrushCanvas();
    } catch (e) {
        console.error("Magic wand failed:", e);
    } finally {
        setIsAiMasking(false);
    }
  }, [settings.magicWandTolerance, recordHistory, updateMaskFromBrushCanvas]);

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    const pos = getMousePos(e);
    const ctx = getCanvasContext(drawingCanvasRef.current);
    
    dragStartPos.current = pos;

    switch(activeTool) {
        case 'brush':
            setInteractionMode('drawing');
            if (ctx) {
                ctx.beginPath();
                ctx.moveTo(pos.x, pos.y);
            }
            break;
        case 'rectangle':
            setInteractionMode('drawing');
            setCurrentSelection(null);
            break;
        case 'crop':
            setInteractionMode('drawing');
            if (!cropRect) { // Start drawing a new crop rect
                setCropRect({ x: pos.x, y: pos.y, width: 0, height: 0, sourceWidth: 0, sourceHeight: 0 });
            }
            break;
        case 'measure':
             setInteractionMode('measuring');
             onScaleReferenceChange({ p1: pos, p2: pos, distance: 0, unit: 'm', sourceWidth: 0, sourceHeight: 0 });
             break;
        case 'lasso':
            setInteractionMode('drawing');
            lassoPoints.current = [pos];
            break;
        case 'magic-wand':
            handleMagicWandClick(pos);
            break;
    }
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (interactionMode === 'idle') return;
    const pos = getMousePos(e);
    const ctx = getCanvasContext(drawingCanvasRef.current);
    const interactionCtx = getCanvasContext(interactionCanvasRef.current);
    if (!ctx || !drawingCanvasRef.current || !interactionCtx || !interactionCanvasRef.current) return;
    
    if (interactionMode === 'drawing') {
        const startPos = dragStartPos.current;
        switch(activeTool) {
            case 'brush':
                ctx.lineWidth = settings.brushSize;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.strokeStyle = `rgba(239, 68, 68, 1)`;
                ctx.filter = `blur(${settings.feathering}px)`;
                ctx.lineTo(pos.x, pos.y);
                ctx.stroke();
                break;
            case 'rectangle': {
                const rect: SelectionRect = {
                    x: Math.min(startPos.x, pos.x),
                    y: Math.min(startPos.y, pos.y),
                    width: Math.abs(pos.x - startPos.x),
                    height: Math.abs(pos.y - startPos.y),
                    sourceWidth: drawingCanvasRef.current.width,
                    sourceHeight: drawingCanvasRef.current.height
                };
                setCurrentSelection(rect);
                break;
            }
            case 'crop': {
                 const rect: SelectionRect = {
                    x: Math.min(startPos.x, pos.x),
                    y: Math.min(startPos.y, pos.y),
                    width: Math.abs(pos.x - startPos.x),
                    height: Math.abs(pos.y - startPos.y),
                    sourceWidth: drawingCanvasRef.current.width,
                    sourceHeight: drawingCanvasRef.current.height
                };
                setCropRect(rect);
                break;
            }
            case 'lasso': {
                lassoPoints.current.push(pos);
                interactionCtx.clearRect(0, 0, interactionCtx.canvas.width, interactionCtx.canvas.height);
                interactionCtx.beginPath();
                interactionCtx.moveTo(lassoPoints.current[0].x, lassoPoints.current[0].y);
                for (let i = 1; i < lassoPoints.current.length; i++) {
                    interactionCtx.lineTo(lassoPoints.current[i].x, lassoPoints.current[i].y);
                }
                interactionCtx.strokeStyle = 'rgba(239, 68, 68, 1)';
                interactionCtx.lineWidth = 2;
                interactionCtx.stroke();
                break;
            }
        }
    } else if (interactionMode === 'measuring' && scaleReference) {
        onScaleReferenceChange({ ...scaleReference, p2: pos });
    } else if (interactionMode === 'moving' || interactionMode === 'resizing') {
        const dx = pos.x - dragStartPos.current.x;
        const dy = pos.y - dragStartPos.current.y;
        
        const updateRect = (rect: SelectionRect, handle: ResizeHandle | null): SelectionRect => {
            let { x, y, width, height } = rect;
            if (interactionMode === 'moving') {
                return { ...rect, x: x + dx, y: y + dy };
            }
            if (handle) {
                 if (handle.includes('l')) { x += dx; width -= dx; }
                 if (handle.includes('r')) { width += dx; }
                 if (handle.includes('t')) { y += dy; height -= dy; }
                 if (handle.includes('b')) { height += dy; }
                 if (width < 0) { x += width; width = -width; }
                 if (height < 0) { y += height; height = -height; }
                 return { ...rect, x, y, width, height };
            }
            return rect;
        }

        if (initialRectOnDrag.current) {
            const newRect = updateRect(initialRectOnDrag.current, activeHandle);
            if(activeTool === 'crop') setCropRect(newRect);
            else setCurrentSelection(newRect);
        }
    }
  }, [interactionMode, activeTool, activeHandle, settings, scaleReference, onScaleReferenceChange]);
  
  const handleMouseUp = useCallback(() => {
    if (interactionMode === 'idle') return;
    const drawCtx = getCanvasContext(drawingCanvasRef.current);
    const interactionCanvas = interactionCanvasRef.current;
    if (!drawCtx || !drawingCanvasRef.current || !interactionCanvas) return;

    if (interactionMode === 'drawing') {
        switch (activeTool) {
            case 'rectangle':
                if (currentSelection && (currentSelection.width < 5 || currentSelection.height < 5)) {
                    setCurrentSelection(null);
                    generateMaskFromSelection(null);
                    recordHistory(null);
                } else if (currentSelection) {
                    recordHistory(currentSelection);
                    generateMaskFromSelection(currentSelection);
                }
                break;
            case 'lasso': {
                const points = lassoPoints.current;
                if (points.length > 2) {
                    drawCtx.globalCompositeOperation = 'source-over';
                    drawCtx.fillStyle = 'rgba(239, 68, 68, 1)';
                    drawCtx.beginPath();
                    drawCtx.moveTo(points[0].x, points[0].y);
                    for (let i = 1; i < points.length; i++) {
                        drawCtx.lineTo(points[i].x, points[i].y);
                    }
                    drawCtx.closePath();
                    drawCtx.fill();
                    
                    getCanvasContext(interactionCanvas)?.clearRect(0,0,interactionCanvas.width, interactionCanvas.height);
                    recordHistory(drawCtx.getImageData(0, 0, drawCtx.canvas.width, drawCtx.canvas.height));
                    updateMaskFromBrushCanvas();
                }
                lassoPoints.current = [];
                break;
            }
            default: // Brush and others
                drawCtx.beginPath(); // clear path
                recordHistory(drawCtx.getImageData(0, 0, drawCtx.canvas.width, drawCtx.canvas.height));
                updateMaskFromBrushCanvas();
                break;
        }
    } else if (activeTool === 'rectangle' && currentSelection) {
        recordHistory(currentSelection);
        generateMaskFromSelection(currentSelection);
    } else if (interactionMode === 'measuring' && scaleReference) {
        const distancePx = Math.sqrt(Math.pow(scaleReference.p2.x - scaleReference.p1.x, 2) + Math.pow(scaleReference.p2.y - scaleReference.p1.y, 2));
        const realDistanceStr = prompt(language === 'vi' ? `Nhập khoảng cách thực tế (vd: 3.5m, 10ft):` : `Enter the real-world distance (e.g., 3.5m, 10ft):`);
        if (realDistanceStr) {
            const match = realDistanceStr.match(/(\d*\.?\d+)\s*(\w+)/);
            if (match) {
                const distance = parseFloat(match[1]);
                const unit = match[2];
                onScaleReferenceChange({
                    ...scaleReference,
                    distance,
                    unit,
                    sourceWidth: drawingCanvasRef.current?.width || 0,
                    sourceHeight: drawingCanvasRef.current?.height || 0,
                });
            }
        }
    }
    
    setInteractionMode('idle');
    setActiveHandle(null);
  }, [interactionMode, activeTool, currentSelection, recordHistory, generateMaskFromSelection, updateMaskFromBrushCanvas, language, scaleReference, onScaleReferenceChange]);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
    }
  }, [handleMouseMove, handleMouseUp]);

  const handleApplyCrop = () => {
    if (!cropRect) return;

    const originalImage = new Image();
    originalImage.src = URL.createObjectURL(imageFile);
    originalImage.onload = () => {
        const { scale, offsetX, offsetY } = imageTransform.current;
        const sourceX = (cropRect.x - offsetX) / scale;
        const sourceY = (cropRect.y - offsetY) / scale;
        const sourceWidth = cropRect.width / scale;
        const sourceHeight = cropRect.height / scale;

        const cropCanvas = document.createElement('canvas');
        cropCanvas.width = sourceWidth;
        cropCanvas.height = sourceHeight;
        const cropCtx = cropCanvas.getContext('2d');
        if (cropCtx) {
            cropCtx.drawImage(originalImage, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, sourceWidth, sourceHeight);
            const dataUrl = cropCanvas.toDataURL('image/png');
            const newFile = dataURLtoFile(dataUrl, `cropped-${imageFile.name}`);
            
            onImageCropped(newFile);
            setDisplayState({ src: dataUrl, isCropped: true });
            setCropRect(null);
            onActiveToolChange('brush');
            resetHistory('brush');
        }
    };
  };

  const handleResetImage = () => {
    const newSrc = URL.createObjectURL(imageFile);
    setDisplayState({ src: newSrc, isCropped: false });
    onImageCropped(null);
    resetHistory(activeTool);
  };


  const handleClear = () => {
      recordHistory(activeTool === 'rectangle' ? null : createEmptyImageData());
  };
  
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const handleUndo = () => canUndo && setHistoryIndex(prev => prev - 1);
  const handleRedo = () => canRedo && setHistoryIndex(prev => prev + 1);
  
  const getHandleCursor = (handle: ResizeHandle) => {
    switch (handle) {
      case 'tl': case 'br': return 'nwse-resize';
      case 'tr': case 'bl': return 'nesw-resize';
      case 't': case 'b': return 'ns-resize';
      case 'l': case 'r': return 'ew-resize';
      default: return 'default';
    }
  };

  const handleRemoveImage = () => {
    onImageFilesChange([]);
  };
  const handleChangeImageClick = () => {
    fileInputRef.current?.click();
  };
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageFilesChange([e.target.files[0]]);
    }
  };

  const handleAiSelectSky = async () => {
    if (!imageFile) return;
    setIsAiMasking(true);
    try {
        const maskDataUrl = await geminiService.segmentSky(imageFile);
        
        const drawingCtx = getCanvasContext(drawingCanvasRef.current);
        if (!drawingCtx || !drawingCanvasRef.current) {
            setIsAiMasking(false);
            return;
        }

        const { width, height } = drawingCanvasRef.current;
        const { offsetX, offsetY, scaledWidth, scaledHeight } = imageTransform.current;
        
        const maskImg = new Image();
        maskImg.onload = () => {
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = width;
            tempCanvas.height = height;
            const tempCtx = tempCanvas.getContext('2d');
            if (!tempCtx) {
                setIsAiMasking(false);
                return;
            };

            tempCtx.drawImage(maskImg, offsetX, offsetY, scaledWidth, scaledHeight);
            const maskImageData = tempCtx.getImageData(0, 0, width, height);
            const maskData = maskImageData.data;

            const previewImageData = drawingCtx.createImageData(width, height);
            const previewData = previewImageData.data;

            for (let i = 0; i < maskData.length; i += 4) {
                if (maskData[i] > 200) { // Check for white pixel
                    previewData[i] = 239;     // R
                    previewData[i + 1] = 68;  // G
                    previewData[i + 2] = 68;  // B
                    previewData[i + 3] = 255; // A (full opacity)
                }
            }
            
            drawingCtx.clearRect(0, 0, width, height);
            drawingCtx.putImageData(previewImageData, 0, 0);

            recordHistory(drawingCtx.getImageData(0, 0, width, height));
            updateMaskFromBrushCanvas();
            
            setIsAiMasking(false);
        };
        maskImg.onerror = () => {
            console.error("Failed to load AI-generated mask image.");
            setIsAiMasking(false);
        }
        maskImg.src = maskDataUrl;

    } catch (error) {
        console.error("AI Sky Segmentation failed:", error);
        // TODO: Show an error to the user
        setIsAiMasking(false);
    }
  };

  const isCropMode = activeTool === 'crop';
  const isMeasureMode = activeTool === 'measure';
  const showPromptInRect = feature?.id === 'ai-inpainting-editor';

  return (
    <div ref={containerRef} className="w-full h-full relative select-none">
      <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
      <div className="absolute top-2 right-2 z-20 flex items-center gap-2">
           <button onClick={handleChangeImageClick} title={language === 'vi' ? 'Thay đổi ảnh nguồn' : 'Change source image'} className="flex items-center gap-2 px-3 py-1.5 bg-neutral-900/70 text-white rounded-md hover:bg-neutral-800 text-sm backdrop-blur-sm">
              <UploadIcon className="h-4 w-4" />
              {language === 'vi' ? 'Đổi ảnh' : 'Change'}
           </button>
            <button onClick={onOpenCamera} className="p-1.5 bg-neutral-900/70 text-white rounded-md hover:bg-neutral-800 backdrop-blur-sm" title={language === 'vi' ? 'Chụp ảnh' : 'Take Photo'}>
              <CameraIcon className="h-4 w-4" />
            </button>
           <button onClick={handleRemoveImage} className="p-1.5 bg-neutral-900/70 text-white rounded-md hover:bg-red-500/80 backdrop-blur-sm" title={language === 'vi' ? 'Xóa ảnh' : 'Remove Image'}>
              <XIcon className="h-4 w-4" />
           </button>
      </div>

      <canvas ref={imageCanvasRef} className="absolute top-0 left-0" />
      <canvas 
        ref={drawingCanvasRef} 
        className="absolute top-0 left-0"
        style={{ 
            cursor: 'none',
            opacity: settings.maskOpacity / 100,
        }}
      />
       <canvas 
        ref={interactionCanvasRef} 
        className="absolute top-0 left-0"
        style={{ cursor: 'crosshair' }}
        onMouseDown={handleCanvasMouseDown}
      />
      
      {/* CROP UI */}
      {isCropMode && (
          <div 
            className="absolute top-0 left-0 w-full h-full"
            style={{ cursor: 'crosshair' }}
            onMouseDown={handleCanvasMouseDown}
          >
            {cropRect && (
                <>
                    {/* Overlay */}
                    <div className="absolute top-0 left-0 w-full h-full bg-black/50" style={{
                        clipPath: `polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${cropRect.x}px ${cropRect.y}px, ${cropRect.x}px ${cropRect.y+cropRect.height}px, ${cropRect.x+cropRect.width}px ${cropRect.y+cropRect.height}px, ${cropRect.x+cropRect.width}px ${cropRect.y}px, ${cropRect.x}px ${cropRect.y}px)`
                    }} />
                    {/* Crop Rectangle */}
                    <div 
                        className="absolute border-2 border-dashed border-white" 
                        style={{ 
                            left: cropRect.x, top: cropRect.y,
                            width: cropRect.width, height: cropRect.height,
                            cursor: 'move',
                        }}
                        onMouseDown={(e) => startRectangleInteraction(e)}
                    >
                        {HANDLES.map(handle => (
                            <div key={handle} className="absolute bg-white border border-neutral-900 rounded-full"
                                style={{
                                    top: handle.includes('t') ? -5 : handle.includes('b') ? 'auto' : '50%',
                                    bottom: handle.includes('b') ? -5 : 'auto',
                                    left: handle.includes('l') ? -5 : handle.includes('r') ? 'auto' : '50%',
                                    right: handle.includes('r') ? -5 : 'auto',
                                    transform: `translate(${handle.includes('l') || handle.includes('r') ? 0 : -50}%, ${handle.includes('t') || handle.includes('b') ? 0 : -50}%)`,
                                    width: 10, height: 10,
                                    cursor: getHandleCursor(handle),
                                }}
                                onMouseDown={(e) => startRectangleInteraction(e, handle)}
                            />
                        ))}
                    </div>
                </>
            )}
          </div>
      )}

      {/* MASKING RECTANGLE UI */}
      {activeTool === 'rectangle' && currentSelection && (
        <div 
          className="absolute border-2 border-dashed border-amber-500" 
          style={{ 
            left: currentSelection.x, top: currentSelection.y,
            width: currentSelection.width, height: currentSelection.height,
            cursor: 'move',
          }}
          onMouseDown={(e) => startRectangleInteraction(e)}
        >
          {showPromptInRect && (
            <textarea
                value={prompt}
                onChange={(e) => onPromptChange(e.target.value)}
                placeholder={promptPlaceholder || (language === 'vi' ? 'Nhập hướng dẫn chỉnh sửa...' : 'Type your edit here...')}
                className="w-full h-full p-2 bg-black/60 text-white placeholder-gray-300 rounded-sm resize-none focus:outline-none focus:border-amber-400 text-sm"
                onMouseDown={(e) => e.stopPropagation()} // Prevent move start
            />
          )}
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
                width: 10, height: 10,
                cursor: getHandleCursor(handle),
              }}
              onMouseDown={(e) => startRectangleInteraction(e, handle)}
            />
          ))}
        </div>
      )}
      
      {isAiMasking && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-400"></div>
        </div>
      )}

      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between space-x-4 bg-black/60 p-2 rounded-lg backdrop-blur-sm">
        <div className="flex-grow flex items-center space-x-3">
          {feature?.id === 'sky-replacement' && (
            <button
                onClick={handleAiSelectSky}
                disabled={isAiMasking}
                className="flex items-center gap-2 px-3 py-1.5 bg-amber-600/50 text-amber-300 rounded-md hover:bg-amber-600/70 text-sm backdrop-blur-sm disabled:opacity-50 disabled:cursor-wait"
            >
                <SparklesIcon className={`h-4 w-4 ${isAiMasking ? 'animate-spin' : ''}`} />
                {isAiMasking ? (language === 'vi' ? 'Đang phân tích...' : 'Analyzing...') : (language === 'vi' ? 'AI Chọn Bầu trời' : 'AI Select Sky')}
            </button>
          )}

          {activeTool === 'brush' ? (
            <div className="flex-grow flex items-center space-x-3">
              <label htmlFor="feathering" className="text-sm font-medium text-neutral-300 whitespace-nowrap">
                {language === 'vi' ? 'Làm mềm' : 'Feather'}
              </label>
              <input
                id="feathering"
                type="range"
                min="0"
                max="50"
                value={settings.feathering}
                onChange={(e) => onSettingsChange({ ...settings, feathering: +e.target.value })}
                className="w-full h-2 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <span className="text-sm text-neutral-300 w-8 text-center">{settings.feathering}</span>
            </div>
          ) : <div className="flex-grow"></div> }
        </div>

        <div className="flex-shrink-0 flex items-center space-x-2">
            {displayState.isCropped && <button onClick={handleResetImage} title={language === 'vi' ? 'Hoàn tác cắt và quay lại ảnh gốc' : 'Undo crop and revert to original image'} className="px-3 py-1 bg-neutral-800 text-white rounded-md hover:bg-neutral-700 text-sm">{language === 'vi' ? 'Ảnh Gốc' : 'Reset'}</button>}
            {isCropMode && <button onClick={handleApplyCrop} disabled={!cropRect} title={language === 'vi' ? 'Cắt ảnh theo vùng đã chọn' : 'Crop the image to the selected area'} className="px-3 py-1 bg-amber-500 text-black font-semibold rounded-md hover:bg-amber-600 text-sm disabled:opacity-50">{language === 'vi' ? 'Áp dụng' : 'Apply Crop'}</button>}
           
           {!isCropMode && !isMeasureMode &&(
             <>
                <button onClick={handleUndo} disabled={!canUndo} className="p-2 bg-neutral-800 text-white rounded-md hover:bg-neutral-700 text-sm disabled:opacity-50 disabled:cursor-not-allowed" title={language === 'vi' ? 'Hoàn tác (Ctrl+Z)' : 'Undo (Ctrl+Z)'}>
                    <UndoIcon className="h-4 w-4" />
                </button>
                <button onClick={handleRedo} disabled={!canRedo} className="p-2 bg-neutral-800 text-white rounded-md hover:bg-neutral-700 text-sm disabled:opacity-50 disabled:cursor-not-allowed" title={language === 'vi' ? 'Làm lại (Ctrl+Y)' : 'Redo (Ctrl+Y)'}>
                    <RedoIcon className="h-4 w-4" />
                </button>
                <div className="w-px h-6 bg-neutral-700"></div>
                <button onClick={handleClear} className="px-3 py-1 bg-neutral-800 text-white rounded-md hover:bg-neutral-700 text-sm" title={language === 'vi' ? 'Xóa tất cả mặt nạ' : 'Clear entire mask'}>{language === 'vi' ? 'Xóa' : 'Clear'}</button>
             </>
           )}
        </div>
      </div>
    </div>
  );
};

