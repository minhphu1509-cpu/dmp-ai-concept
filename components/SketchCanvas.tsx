
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Language, SketchTool } from '../types';
import { PenToolIcon, LineIcon, RectangleIcon, CircleIcon, EllipseIcon, PolygonIcon, EraserIcon, UndoIcon, RedoIcon, UploadIcon, TrashIcon, ContinueWithIcon, XIcon } from './Icons';

interface SketchCanvasProps {
  language: Language;
  onContinueWith: (imageSrc: string, prompt: string) => void;
}

const SketchToolbar: React.FC<{
    activeTool: SketchTool;
    onToolChange: (tool: SketchTool) => void;
    color: string;
    onColorChange: (color: string) => void;
    size: number;
    onSizeChange: (size: number) => void;
    onUndo: () => void; canUndo: boolean;
    onRedo: () => void; canRedo: boolean;
    onLoadImage: () => void;
    onClear: () => void;
    onContinue: () => void;
    language: Language;
    hasBackgroundImage: boolean;
    onRemoveBgImage: () => void;
}> = (props) => {
    const { activeTool, onToolChange, color, onColorChange, size, onSizeChange, onUndo, canUndo, onRedo, canRedo, onLoadImage, onClear, onContinue, language, hasBackgroundImage, onRemoveBgImage } = props;

    const tools: { id: SketchTool; icon: React.ReactNode; name: string }[] = [
        { id: 'brush', icon: <PenToolIcon className="h-6 w-6" />, name: language === 'vi' ? 'Cọ vẽ' : 'Brush' },
        { id: 'eraser', icon: <EraserIcon className="h-6 w-6" />, name: language === 'vi' ? 'Tẩy' : 'Eraser' },
        { id: 'line', icon: <LineIcon className="h-6 w-6" />, name: language === 'vi' ? 'Đường thẳng' : 'Line' },
        { id: 'rectangle', icon: <RectangleIcon className="h-6 w-6" />, name: language === 'vi' ? 'Chữ nhật' : 'Rectangle' },
        { id: 'circle', icon: <CircleIcon className="h-6 w-6" />, name: language === 'vi' ? 'Tròn' : 'Circle' },
        { id: 'ellipse', icon: <EllipseIcon className="h-6 w-6" />, name: language === 'vi' ? 'Elip' : 'Ellipse' },
        { id: 'polygon', icon: <PolygonIcon className="h-6 w-6" />, name: language === 'vi' ? 'Đa giác' : 'Polygon' },
    ];
    
    return (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 md:bottom-auto md:top-1/2 md:left-auto md:right-4 md:-translate-y-1/2 md:translate-x-0">
          <div className="flex items-center gap-1 p-2 bg-neutral-900/80 backdrop-blur-sm rounded-lg shadow-lg md:flex-col">
            {/* Tools */}
            {tools.map(tool => (
                <button key={tool.id} onClick={() => onToolChange(tool.id)} title={tool.name} className={`p-3 rounded-md transition-colors ${activeTool === tool.id ? 'bg-amber-500 text-black' : 'hover:bg-neutral-700 text-neutral-300'}`}>{tool.icon}</button>
            ))}
            {/* Separator */}
            <div className="w-px h-10 bg-neutral-700 mx-1 md:w-10 md:h-px md:my-1"></div>
            {/* Settings */}
            <div className="flex flex-col items-center gap-2 p-1 relative group">
                <div className="w-8 h-8 rounded-full border-2 border-neutral-600" style={{ backgroundColor: color }}></div>
                <input type="color" value={color} onChange={e => onColorChange(e.target.value)} className="absolute w-8 h-8 opacity-0 cursor-pointer"/>
                <input type="range" min="1" max="50" step="1" value={size} onChange={e => onSizeChange(Number(e.target.value))} className="w-16 md:w-20 accent-amber-500"/>
                <span className="text-xs text-neutral-400">{size}px</span>
            </div>
             {/* Separator */}
            <div className="w-px h-10 bg-neutral-700 mx-1 md:w-10 md:h-px md:my-1"></div>
            {/* Actions */}
            <button onClick={onUndo} disabled={!canUndo} title={language === 'vi' ? 'Hoàn tác' : 'Undo'} className="p-3 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-700 text-neutral-300"><UndoIcon className="h-6 w-6" /></button>
            <button onClick={onRedo} disabled={!canRedo} title={language === 'vi' ? 'Làm lại' : 'Redo'} className="p-3 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-700 text-neutral-300"><RedoIcon className="h-6 w-6" /></button>
            <button onClick={onLoadImage} title={hasBackgroundImage ? (language === 'vi' ? 'Đổi ảnh nền' : 'Change Background') : (language === 'vi' ? 'Tải ảnh nền' : 'Load Background')} className="p-3 rounded-md transition-colors hover:bg-neutral-700 text-neutral-300"><UploadIcon className="h-6 w-6" /></button>
            {hasBackgroundImage && (
                 <button onClick={onRemoveBgImage} title={language === 'vi' ? 'Xóa ảnh nền' : 'Remove Background Image'} className="p-3 rounded-md transition-colors hover:bg-neutral-700 text-neutral-300"><XIcon className="h-6 w-6" /></button>
            )}
            <button onClick={onClear} title={language === 'vi' ? 'Xóa bản vẽ' : 'Clear Drawing'} className="p-3 rounded-md transition-colors hover:bg-neutral-700 text-neutral-300"><TrashIcon className="h-6 w-6" /></button>
            {/* Separator */}
            <div className="w-px h-10 bg-neutral-700 mx-1 md:w-10 md:h-px md:my-1"></div>
            <button onClick={onContinue} title={language === 'vi' ? 'Tiếp tục Sáng tạo' : 'Continue Creating'} className="p-3 rounded-md transition-colors bg-amber-500/80 hover:bg-amber-500 text-black"><ContinueWithIcon className="h-6 w-6" /></button>
          </div>
        </div>
    );
};

export const SketchCanvas: React.FC<SketchCanvasProps> = ({ language, onContinueWith }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const bgCanvasRef = useRef<HTMLCanvasElement>(null);
    const drawingCanvasRef = useRef<HTMLCanvasElement>(null);
    const interactionCanvasRef = useRef<HTMLCanvasElement>(null);
    const imageInputRef = useRef<HTMLInputElement>(null);

    const [activeTool, setActiveTool] = useState<SketchTool>('brush');
    const [color, setColor] = useState('#FFFFFF');
    const [size, setSize] = useState(5);
    const [isDrawing, setIsDrawing] = useState(false);
    const [history, setHistory] = useState<ImageData[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [polygonPoints, setPolygonPoints] = useState<{x: number, y: number}[]>([]);
    const [backgroundImage, setBackgroundImage] = useState<HTMLImageElement | null>(null);
    
    const lastPoint = useRef<{ x: number; y: number } | null>(null);
    const strokePoints = useRef<{x: number, y: number}[]>([]);

    const getCanvasContext = (canvas: HTMLCanvasElement | null, options?: CanvasRenderingContext2DSettings) => canvas?.getContext('2d', options);

    const recordHistory = useCallback(() => {
        const ctx = getCanvasContext(drawingCanvasRef.current);
        if (!ctx || !drawingCanvasRef.current) return;
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(ctx.getImageData(0, 0, drawingCanvasRef.current.width, drawingCanvasRef.current.height));
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
    }, [history, historyIndex]);

    const redrawAll = useCallback(() => {
        const bgCtx = getCanvasContext(bgCanvasRef.current);
        const drawCtx = getCanvasContext(drawingCanvasRef.current);
        const canvases = [bgCanvasRef.current, drawingCanvasRef.current, interactionCanvasRef.current];

        canvases.forEach(canvas => {
            if (canvas && containerRef.current) {
                canvas.width = containerRef.current.clientWidth;
                canvas.height = containerRef.current.clientHeight;
            }
        });

        if (bgCtx && bgCanvasRef.current) {
            bgCtx.fillStyle = '#101010';
            bgCtx.fillRect(0, 0, bgCanvasRef.current.width, bgCanvasRef.current.height);
            if (backgroundImage) {
                bgCtx.drawImage(backgroundImage, 0, 0, bgCanvasRef.current.width, bgCanvasRef.current.height);
            }
        }
        
        if (drawCtx && history[historyIndex]) {
            drawCtx.putImageData(history[historyIndex], 0, 0);
        }
    }, [backgroundImage, history, historyIndex]);

    useEffect(() => {
        const resizeObserver = new ResizeObserver(() => redrawAll());
        if (containerRef.current) resizeObserver.observe(containerRef.current);
        return () => resizeObserver.disconnect();
    }, [redrawAll]);

    useEffect(() => {
        redrawAll();
    }, [redrawAll]);
    
    useEffect(() => {
        if (!history.length && drawingCanvasRef.current?.width > 0) {
            const drawCtx = getCanvasContext(drawingCanvasRef.current);
            if(drawCtx && drawingCanvasRef.current) {
                const initialImageData = drawCtx.createImageData(drawingCanvasRef.current.width, drawingCanvasRef.current.height);
                setHistory([initialImageData]);
                setHistoryIndex(0);
            }
        }
    }, [history.length, drawingCanvasRef.current?.width]);
    
    const handleUndo = () => historyIndex > 0 && setHistoryIndex(i => i - 1);
    const handleRedo = () => historyIndex < history.length - 1 && setHistoryIndex(i => i + 1);

    const handleClear = () => {
        const drawCtx = getCanvasContext(drawingCanvasRef.current);
        if (!drawCtx || !drawingCanvasRef.current) return;
        drawCtx.clearRect(0, 0, drawingCanvasRef.current.width, drawingCanvasRef.current.height);
        recordHistory();
    }
    
    const handleLoadImage = () => imageInputRef.current?.click();
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    setBackgroundImage(img);
                };
                img.src = event.target?.result as string;
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };
    
    const handleRemoveBgImage = () => {
        setBackgroundImage(null);
    };

    const getMousePos = (e: React.MouseEvent) => {
        const rect = interactionCanvasRef.current?.getBoundingClientRect();
        if (!rect) return { x: 0, y: 0 };
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    const handleMouseDown = (e: React.MouseEvent) => {
        const pos = getMousePos(e);
        setIsDrawing(true);
        lastPoint.current = pos;

        if(activeTool === 'brush' || activeTool === 'eraser') {
            strokePoints.current = [pos];
        } else if(activeTool === 'polygon') {
             const newPoints = [...polygonPoints, pos];
             setPolygonPoints(newPoints);

             if(newPoints.length > 1) {
                 const firstPoint = newPoints[0];
                 const dist = Math.sqrt(Math.pow(pos.x - firstPoint.x, 2) + Math.pow(pos.y - firstPoint.y, 2));
                 if(dist < 10) { 
                     finalizePolygon(newPoints);
                     setIsDrawing(false);
                 }
             }
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDrawing && activeTool !== 'polygon') return;
        const pos = getMousePos(e);
        const interactionCtx = getCanvasContext(interactionCanvasRef.current);
        if (!interactionCtx || !interactionCanvasRef.current) return;

        interactionCtx.clearRect(0, 0, interactionCanvasRef.current.width, interactionCanvasRef.current.height);

        interactionCtx.strokeStyle = color;
        interactionCtx.fillStyle = color;
        interactionCtx.lineWidth = size;
        interactionCtx.lineCap = 'round';
        interactionCtx.lineJoin = 'round';
        
        if (isDrawing) {
            switch (activeTool) {
                case 'brush':
                case 'eraser': {
                    const drawCtx = getCanvasContext(drawingCanvasRef.current);
                    if (!drawCtx) return;
    
                    strokePoints.current.push(pos);
    
                    drawCtx.globalCompositeOperation = activeTool === 'eraser' ? 'destination-out' : 'source-over';
                    drawCtx.strokeStyle = color;
                    drawCtx.lineWidth = size;
                    drawCtx.lineCap = 'round';
                    drawCtx.lineJoin = 'round';
                    
                    const points = strokePoints.current;
                    
                    // For smoothing, we draw segments between midpoints
                    if (points.length > 2) {
                        const p1 = points[points.length - 3];
                        const p2 = points[points.length - 2];
                        const p3 = points[points.length - 1];
    
                        const mid1 = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
                        const mid2 = { x: (p2.x + p3.x) / 2, y: (p2.y + p3.y) / 2 };
                        
                        drawCtx.beginPath();
                        drawCtx.moveTo(mid1.x, mid1.y);
                        drawCtx.quadraticCurveTo(p2.x, p2.y, mid2.x, mid2.y);
                        drawCtx.stroke();
                    }
                    
                    break;
                }
                case 'line':
                    interactionCtx.beginPath();
                    interactionCtx.moveTo(lastPoint.current!.x, lastPoint.current!.y);
                    interactionCtx.lineTo(pos.x, pos.y);
                    interactionCtx.stroke();
                    break;
                case 'rectangle':
                    interactionCtx.strokeRect(lastPoint.current!.x, lastPoint.current!.y, pos.x - lastPoint.current!.x, pos.y - lastPoint.current!.y);
                    break;
                case 'circle': {
                    const radius = Math.sqrt(Math.pow(pos.x - lastPoint.current!.x, 2) + Math.pow(pos.y - lastPoint.current!.y, 2));
                    interactionCtx.beginPath();
                    interactionCtx.arc(lastPoint.current!.x, lastPoint.current!.y, radius, 0, 2 * Math.PI);
                    interactionCtx.stroke();
                    break;
                }
                case 'ellipse':
                    interactionCtx.beginPath();
                    interactionCtx.ellipse(lastPoint.current!.x + (pos.x - lastPoint.current!.x)/2, lastPoint.current!.y + (pos.y - lastPoint.current!.y)/2, Math.abs((pos.x - lastPoint.current!.x)/2), Math.abs((pos.y - lastPoint.current!.y)/2), 0, 0, 2 * Math.PI);
                    interactionCtx.stroke();
                    break;
            }
        } else if (activeTool === 'polygon' && polygonPoints.length > 0) {
             interactionCtx.beginPath();
             interactionCtx.moveTo(polygonPoints[0].x, polygonPoints[0].y);
             for(let i = 1; i < polygonPoints.length; i++) {
                 interactionCtx.lineTo(polygonPoints[i].x, polygonPoints[i].y);
             }
             interactionCtx.lineTo(pos.x, pos.y);
             interactionCtx.stroke();
        }
    };
    
    const finalizePolygon = (points: {x:number, y:number}[]) => {
        const drawCtx = getCanvasContext(drawingCanvasRef.current);
        if (!drawCtx || points.length < 3) {
            setPolygonPoints([]);
            return;
        }
        drawCtx.strokeStyle = color;
        drawCtx.lineWidth = size;
        drawCtx.beginPath();
        drawCtx.moveTo(points[0].x, points[0].y);
        for(let i = 1; i < points.length; i++) {
            drawCtx.lineTo(points[i].x, points[i].y);
        }
        drawCtx.closePath();
        drawCtx.stroke();
        setPolygonPoints([]);
        recordHistory();
    }

    const handleMouseUp = () => {
        if (!isDrawing) return;
        setIsDrawing(false);
        const drawCtx = getCanvasContext(drawingCanvasRef.current);
        const interactionCanvas = interactionCanvasRef.current;
        
        if (activeTool === 'brush' || activeTool === 'eraser') {
            const points = strokePoints.current;
            if (drawCtx && points.length > 0) {
                drawCtx.globalCompositeOperation = activeTool === 'eraser' ? 'destination-out' : 'source-over';
                
                // For very short strokes that didn't form a curve, or just a click
                if (points.length < 3) {
                     if (points.length === 1) { // A single click
                         drawCtx.fillStyle = color;
                         drawCtx.beginPath();
                         drawCtx.arc(points[0].x, points[0].y, size / 2, 0, 2 * Math.PI);
                         drawCtx.fill();
                     } else { // A short line
                         drawCtx.strokeStyle = color;
                         drawCtx.lineWidth = size;
                         drawCtx.lineCap = 'round';
                         drawCtx.lineJoin = 'round';
                         drawCtx.beginPath();
                         drawCtx.moveTo(points[0].x, points[0].y);
                         drawCtx.lineTo(points[1].x, points[1].y);
                         drawCtx.stroke();
                     }
                }
            }
            strokePoints.current = [];
            recordHistory();
        } else if (drawCtx && interactionCanvas && activeTool !== 'polygon') {
            drawCtx.globalCompositeOperation = 'source-over';
            drawCtx.drawImage(interactionCanvas, 0, 0);
            getCanvasContext(interactionCanvas)?.clearRect(0, 0, interactionCanvas.width, interactionCanvas.height);
            recordHistory();
        }
    };

    const handleDoubleClick = () => {
        if (activeTool === 'polygon' && polygonPoints.length > 2) {
            finalizePolygon(polygonPoints);
        }
    }
    
    const handleContinue = () => {
        const finalCanvas = document.createElement('canvas');
        if (bgCanvasRef.current && drawingCanvasRef.current) {
            finalCanvas.width = bgCanvasRef.current.width;
            finalCanvas.height = bgCanvasRef.current.height;
            const finalCtx = getCanvasContext(finalCanvas);
            if (finalCtx) {
                finalCtx.drawImage(bgCanvasRef.current, 0, 0);
                finalCtx.drawImage(drawingCanvasRef.current, 0, 0);
                const dataUrl = finalCanvas.toDataURL('image/png');
                onContinueWith(dataUrl, 'A photorealistic render based on this sketch');
            }
        }
    };
    
    return (
        <div ref={containerRef} className="w-full h-full relative cursor-crosshair overflow-hidden">
            <canvas ref={bgCanvasRef} className="absolute inset-0" />
            <canvas ref={drawingCanvasRef} className="absolute inset-0" />
            <canvas 
                ref={interactionCanvasRef} 
                className="absolute inset-0" 
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseOut={handleMouseUp}
                onDoubleClick={handleDoubleClick}
            />
            <SketchToolbar 
                activeTool={activeTool} onToolChange={(tool) => {
                    if (activeTool === 'polygon' && polygonPoints.length > 2) {
                        finalizePolygon(polygonPoints);
                    }
                    setPolygonPoints([]);
                    setActiveTool(tool);
                }}
                color={color} onColorChange={setColor}
                size={size} onSizeChange={setSize}
                onUndo={handleUndo} canUndo={historyIndex > 0}
                onRedo={handleRedo} canRedo={historyIndex < history.length - 1}
                onLoadImage={handleLoadImage}
                onClear={handleClear}
                onContinue={handleContinue}
                language={language}
                hasBackgroundImage={!!backgroundImage}
                onRemoveBgImage={handleRemoveBgImage}
            />
            <input type="file" ref={imageInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
        </div>
    );
};
