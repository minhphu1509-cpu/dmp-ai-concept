import React, { useState, useEffect, useRef, WheelEvent as ReactWheelEvent, MouseEvent as ReactMouseEvent, TouchEvent as ReactTouchEvent, useCallback } from 'react';
import { Language, Feature, MaskingSettings, MaskTool, MapCoordinates, MapSelectionMode, PointOfInterest, GenerationFormState, ScaleReference } from '../types';
import { MaskEditor } from './MaskEditor';
import { MapDisplay } from './MapDisplay';
import { SketchCanvas } from './SketchCanvas';
import { UploadIcon, CubeIcon, DownloadIcon, ContinueWithIcon, FeatureIcon, CheckCircleIcon, MagnifyingGlassIcon, NoFilterIcon, GrayscaleIcon, SepiaIcon, InvertIcon, CameraIcon, XIcon, ChevronLeftIcon, ChevronRightIcon, BookOpenIcon, SparklesIcon, TrashIcon, ShareIcon, PlusIcon, ViewGridIcon, RectangleIcon, InfoIcon, MaximizeIcon, MinimizeIcon, ZoomInIcon, ZoomOutIcon } from './Icons';
import { PhotoTourViewer } from './PhotoTourViewer';
import { GUIDE_CONTENT } from '../constants';
import { ImageCompareSlider } from './ImageCompareSlider';

// Renders simple markdown like **bold** text
const SimpleMarkdownRenderer: React.FC<{ text: string }> = ({ text }) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return (
        <p>
            {parts.map((part, index) =>
                part.startsWith('**') && part.endsWith('**') ?
                <strong key={index} className="font-bold text-neutral-100">{part.slice(2, -2)}</strong> :
                part
            )}
        </p>
    );
};


declare const JSZip: any;

interface MainPanelProps {
  language: Language;
  feature?: Feature;
  imageFiles: File[];
  features: Feature[];
  formState: GenerationFormState;
  onImageFilesChange: (files: File[]) => void;
  onImageCropped: (file: File | null) => void;
  generatedImages: string[] | null;
  generatedVideoUrl: string | null;
  generatedText?: string | null;
  isLoading: boolean;
  isCleaning: boolean;
  error: string | null;
  maskingSettings: MaskingSettings;
  onMaskingSettingsChange: (settings: MaskingSettings) => void;
  onMaskChange: (dataUrl: string | null) => void;
  activeMaskTool: MaskTool;
  onActiveMaskToolChange: (tool: MaskTool) => void;
  prompt: string;
  onPromptChange: (prompt: string) => void;
  generationProgress: string | null;
  onContinueWith: (imageSrc: string, prompt: string) => void;
  mapLocation: MapCoordinates | null;
  onMapLocationChange: (coords: MapCoordinates) => void;
  mapSelectionMode: MapSelectionMode;
  onSelectionEnd: (imageDataUrl: string) => void;
  onSelectionCancel: () => void;
  pointsOfInterest: PointOfInterest[];
  onAnalyzeImage: (imageSrc: string, prompt: string, featureId: string) => void;
  onCleanImage: (imageSrc: string) => void;
  onDeleteGeneratedImage: (imageSrc: string) => void;
  onOpenCamera: () => void;
  onToggleUserGuide: () => void;
  onStartNew: () => void;
  scaleReference: ScaleReference | null;
  onScaleReferenceChange: (scale: ScaleReference | null) => void;
}

const FilterControls: React.FC<{
    language: Language;
    activeFilter: string;
    onFilterChange: (filter: string) => void;
}> = ({ language, activeFilter, onFilterChange }) => {
    const filters = [
        { name: language === 'vi' ? 'Bình thường' : 'Normal', value: 'none', icon: <NoFilterIcon className="h-5 w-5" /> },
        { name: language === 'vi' ? 'Thang độ xám' : 'Grayscale', value: 'grayscale(100%)', icon: <GrayscaleIcon className="h-5 w-5 rounded" /> },
        { name: language === 'vi' ? 'Nâu đỏ' : 'Sepia', value: 'sepia(100%)', icon: <SepiaIcon className="h-5 w-5 rounded" /> },
        { name: language === 'vi' ? 'Đảo ngược' : 'Invert', value: 'invert(100%)', icon: <InvertIcon className="h-5 w-5 rounded" /> },
    ];

    return (
        <div className="flex items-center gap-2 p-1 bg-neutral-900/80 backdrop-blur-sm rounded-lg border border-neutral-700/50">
            {filters.map(filter => (
                <button
                    key={filter.value}
                    onClick={() => onFilterChange(filter.value)}
                    title={filter.name}
                    className={`p-2 rounded-md transition-all ${activeFilter === filter.value ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 'text-neutral-400 hover:bg-neutral-700 hover:text-white'}`}
                >
                    {filter.icon}
                </button>
            ))}
        </div>
    );
};

// Filmstrip Component for Thumbnail Navigation
const Filmstrip: React.FC<{
    images: string[];
    selectedIndex: number;
    onSelect: (index: number) => void;
}> = ({ images, selectedIndex, onSelect }) => {
    return (
        <div className="flex gap-2 overflow-x-auto p-2 w-full max-w-3xl mx-auto scrollbar-hide">
            {images.map((src, idx) => (
                <button
                    key={idx}
                    onClick={() => onSelect(idx)}
                    className={`relative flex-shrink-0 w-16 h-16 rounded-md overflow-hidden transition-all duration-200 border-2 ${
                        selectedIndex === idx ? 'border-amber-500 scale-105 shadow-md' : 'border-transparent opacity-60 hover:opacity-100 hover:scale-105'
                    }`}
                >
                    <img src={src} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover bg-neutral-800" />
                </button>
            ))}
        </div>
    );
}

// Info Panel Component
const ImageViewerInfo: React.FC<{
    language: Language;
    prompt: string;
    feature: Feature | undefined;
    onClose: () => void;
}> = ({ language, prompt, feature, onClose }) => {
    return (
        <div className="w-80 bg-neutral-900/95 backdrop-blur-xl border-l border-neutral-700/50 h-full flex flex-col absolute right-0 top-0 bottom-0 z-30 shadow-2xl animate-slide-in-right">
            <header className="flex items-center justify-between p-4 border-b border-neutral-800">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">{language === 'vi' ? 'Thông tin ảnh' : 'Image Info'}</h3>
                <button onClick={onClose} className="text-neutral-400 hover:text-white"><XIcon className="h-5 w-5" /></button>
            </header>
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
                <div>
                    <label className="text-xs font-semibold text-neutral-500 uppercase block mb-2">{language === 'vi' ? 'Prompt (Mô tả)' : 'Prompt'}</label>
                    <p className="text-sm text-neutral-200 bg-neutral-800/50 p-3 rounded-lg leading-relaxed border border-neutral-700/50">{prompt}</p>
                </div>
                <div>
                    <label className="text-xs font-semibold text-neutral-500 uppercase block mb-2">{language === 'vi' ? 'Công cụ' : 'Tool'}</label>
                    <div className="flex items-center gap-2 text-neutral-300 bg-neutral-800/50 p-2 rounded-lg border border-neutral-700/50">
                        {feature && <FeatureIcon id={feature.id} className="h-4 w-4 text-amber-500"/>}
                        <span className="text-sm">{feature ? feature[`name_${language}`] : 'N/A'}</span>
                    </div>
                </div>
                <div>
                    <label className="text-xs font-semibold text-neutral-500 uppercase block mb-2">{language === 'vi' ? 'Thông số kỹ thuật' : 'Specs'}</label>
                    <div className="grid grid-cols-2 gap-2 text-xs text-neutral-400">
                        <div className="bg-neutral-800/50 p-2 rounded border border-neutral-700/50">
                            <span className="block text-neutral-500 mb-1">Model</span>
                            <span className="text-neutral-200">Gemini 2.5</span>
                        </div>
                        <div className="bg-neutral-800/50 p-2 rounded border border-neutral-700/50">
                            <span className="block text-neutral-500 mb-1">Format</span>
                            <span className="text-neutral-200">PNG</span>
                        </div>
                         <div className="bg-neutral-800/50 p-2 rounded border border-neutral-700/50">
                            <span className="block text-neutral-500 mb-1">Size</span>
                            <span className="text-neutral-200">~1024px</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const ZoomableImage: React.FC<{
  src: string;
  alt: string;
  viewMode: 'fit' | 'fill';
  onDoubleClick?: (e: ReactMouseEvent<HTMLDivElement>) => void;
  scale: number;
  position: { x: number, y: number };
  onTransformChange: (scale: number, position: { x: number, y: number }) => void;
  style?: React.CSSProperties;
}> = ({ src, alt, viewMode, onDoubleClick, scale, position, onTransformChange, style }) => {
  const [isPanning, setIsPanning] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const lastPosition = useRef({ x: 0, y: 0 });

  useEffect(() => {
      onTransformChange(1, { x: 0, y: 0 });
  }, [src, viewMode, onTransformChange]);

  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    const scaleAmount = 0.1;
    const newScale = e.deltaY < 0
      ? Math.min(10, scale * (1 + scaleAmount))
      : Math.max(0.5, scale / (1 + scaleAmount));

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const scaleRatio = newScale / scale;
    const newX = mouseX - (mouseX - position.x) * scaleRatio;
    const newY = mouseY - (mouseY - position.y) * scaleRatio;

    onTransformChange(newScale, { x: newX, y: newY });
  };

  const handleMouseDown = (e: ReactMouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsPanning(true);
    lastPosition.current = { x: e.clientX, y: e.clientY };
    if (containerRef.current) containerRef.current.style.cursor = 'grabbing';
  };

  const handleMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!isPanning) return;
    e.preventDefault();
    e.stopPropagation();
    const dx = e.clientX - lastPosition.current.x;
    const dy = e.clientY - lastPosition.current.y;
    lastPosition.current = { x: e.clientX, y: e.clientY };
    onTransformChange(scale, { x: position.x + dx, y: position.y + dy });
  };

  const handleMouseUpOrLeave = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!isPanning) return;
    e.preventDefault();
    e.stopPropagation();
    setIsPanning(false);
    if (containerRef.current) containerRef.current.style.cursor = scale > 1 ? 'grab' : 'default';
  };

  return (
    <div
      ref={containerRef}
      className="w-full h-full flex items-center justify-center overflow-hidden bg-transparent touch-none relative"
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUpOrLeave}
      onMouseLeave={handleMouseUpOrLeave}
      onDoubleClick={onDoubleClick}
      style={{ cursor: isPanning ? 'grabbing' : scale > 1 ? 'grab' : 'default', ...style }}
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        className={`max-w-none transition-transform duration-75 ease-out ${viewMode === 'fit' ? 'w-auto h-auto max-w-full max-h-full object-contain' : 'w-auto h-auto'}`}
        style={{
          transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
          width: viewMode === 'fill' ? 'auto' : undefined,
          height: viewMode === 'fill' ? 'auto' : undefined,
        }}
        draggable={false}
      />
    </div>
  );
};

const ViewModeToggle: React.FC<{
    language: Language;
    viewMode: 'grid' | 'single';
    onViewModeChange: (mode: 'grid' | 'single') => void;
}> = ({ language, viewMode, onViewModeChange }) => {
    return (
        <div className="flex items-center gap-1 p-1 bg-neutral-900/80 backdrop-blur-sm rounded-lg border border-neutral-700/50">
            <button
                onClick={() => onViewModeChange('grid')}
                title={language === 'vi' ? 'Xem lưới' : 'Grid View'}
                className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-amber-500 text-black' : 'text-neutral-400 hover:bg-neutral-700'}`}
            >
                <ViewGridIcon className="h-5 w-5" />
            </button>
            <button
                onClick={() => onViewModeChange('single')}
                title={language === 'vi' ? 'Xem đơn' : 'Single View'}
                className={`p-2 rounded-md transition-colors ${viewMode === 'single' ? 'bg-amber-500 text-black' : 'text-neutral-400 hover:bg-neutral-700'}`}
            >
                <RectangleIcon className="h-5 w-5" />
            </button>
        </div>
    );
};

const GeneratedImageActions: React.FC<{
  language: Language;
  generatedImages: string[] | null;
  selectedImageSrc: string | null;
  onContinueWith: (imageSrc: string, prompt: string) => void;
  prompt: string;
  featureId: string;
  onAnalyzeImage: (imageSrc: string, prompt: string, featureId: string) => void;
  onCleanImage: (imageSrc: string) => void;
  onDeleteImage: (imageSrc: string) => void;
  isCleaning: boolean;
  activeFilter: string;
  onStartNew: () => void;
}> = ({ language, generatedImages, selectedImageSrc, onContinueWith, prompt, featureId, onAnalyzeImage, onCleanImage, onDeleteImage, isCleaning, activeFilter, onStartNew }) => {
  const [isZipping, setIsZipping] = useState(false);

  if (!generatedImages || generatedImages.length === 0) return null;

  const handleDownload = () => {
    if (!selectedImageSrc) return;

    if (activeFilter === 'none') {
        const link = document.createElement('a');
        link.href = selectedImageSrc;
        link.download = `ai-concep-studio-result-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } else {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = selectedImageSrc;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.filter = activeFilter;
                ctx.drawImage(img, 0, 0);
                const dataUrl = canvas.toDataURL('image/png');
                
                const link = document.createElement('a');
                link.href = dataUrl;
                link.download = `ai-concep-studio-filtered-${Date.now()}.png`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
        };
    }
  };
  
  const handleDownloadAll = async () => {
    if (!generatedImages || generatedImages.length === 0) return;

    setIsZipping(true);
    try {
        const zip = new JSZip();
        const fetchAsBlob = (url: string) => fetch(url).then(res => res.blob());

        await Promise.all(generatedImages.map(async (src, index) => {
            const blob = await fetchAsBlob(src);
            const mimeType = blob.type;
            const extension = mimeType.split('/')[1] || 'png';
            zip.file(`image-${index + 1}.${extension}`, blob);
        }));

        const zipBlob = await zip.generateAsync({ type: 'blob' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(zipBlob);
        link.download = `ai-concep-studio-results-${Date.now()}.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);

    } catch (error) {
        console.error("Failed to create ZIP file:", error);
    } finally {
        setIsZipping(false);
    }
  };

  const handleShare = async () => {
    if (!navigator.share || !selectedImageSrc) return;
    try {
      const response = await fetch(selectedImageSrc);
      const blob = await response.blob();
      const file = new File([blob], `ai-concept-studio-result.png`, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: language === 'vi' ? 'Ảnh AI' : 'AI Image',
          text: `Tạo bởi DMP. AI Concept Studio. Prompt: ${prompt}`,
        });
      } else {
        console.log("Cannot share files on this browser.");
      }
    } catch (error) {
      if ((error as DOMException).name !== 'AbortError') {
        console.error('Error sharing:', error);
      }
    }
  };

  const handleAnalyze = () => {
      if (selectedImageSrc && featureId) {
          onAnalyzeImage(selectedImageSrc, prompt, featureId);
      }
  }

  const handleClean = () => {
    if (selectedImageSrc) {
        onCleanImage(selectedImageSrc);
    }
  }
  
  const handleDelete = () => {
    if (selectedImageSrc) {
        onDeleteImage(selectedImageSrc);
    }
  };

  const handleContinue = () => {
      if (selectedImageSrc) {
          onContinueWith(selectedImageSrc, prompt);
      }
  };

  const showMultiImageActions = generatedImages && generatedImages.length > 1;

  return (
    <div className="flex items-center justify-center gap-3 p-2 bg-neutral-900/50 rounded-lg">
      <button 
        onClick={onStartNew}
        className="flex items-center gap-2 px-4 py-2 bg-neutral-800 rounded-md hover:bg-neutral-700 font-semibold transition-colors"
        title={language === 'vi' ? 'Bắt đầu một quy trình mới' : 'Start a new process'}
      >
        <PlusIcon className="h-5 w-5" />
        <span>{language === 'vi' ? 'Mới' : 'New'}</span>
      </button>

      <button onClick={handleDownload} disabled={!selectedImageSrc} className="flex items-center gap-2 px-4 py-2 bg-neutral-800 rounded-md hover:bg-neutral-700 font-semibold transition-colors disabled:opacity-50" title={language === 'vi' ? 'Tải xuống ảnh hiện tại' : 'Download current image'}>
        <DownloadIcon className="h-5 w-5" />
        {showMultiImageActions
            ? (language === 'vi' ? 'Tải ảnh đã chọn' : 'Download Selected')
            : (language === 'vi' ? 'Tải xuống' : 'Download')
        }
      </button>

      {showMultiImageActions && (
          <button onClick={handleDownloadAll} disabled={isZipping} className="flex items-center gap-2 px-4 py-2 bg-neutral-800 rounded-md hover:bg-neutral-700 font-semibold transition-colors disabled:opacity-50" title={language === 'vi' ? 'Tải tất cả ảnh dưới dạng file ZIP' : 'Download all images as a ZIP file'}>
            <DownloadIcon className="h-5 w-5" />
            {isZipping 
                ? (language === 'vi' ? 'Đang nén...' : 'Zipping...')
                : (language === 'vi' ? 'Tải Tất cả (ZIP)' : 'Download All (ZIP)')
            }
        </button>
      )}

      {navigator.share && (
          <button 
            onClick={handleShare} 
            disabled={!selectedImageSrc} 
            className="flex items-center gap-2 px-4 py-2 bg-neutral-800 rounded-md hover:bg-neutral-700 font-semibold transition-colors disabled:opacity-50"
            title={language === 'vi' ? 'Chia sẻ ảnh' : 'Share image'}
          >
            <ShareIcon className="h-5 w-5" />
            <span>{language === 'vi' ? 'Chia sẻ' : 'Share'}</span>
          </button>
      )}
      
      <button onClick={handleClean} disabled={!selectedImageSrc || isCleaning} className="flex items-center gap-2 px-4 py-2 bg-neutral-800 rounded-md hover:bg-neutral-700 font-semibold transition-colors disabled:opacity-50" title={language === 'vi' ? 'Sử dụng AI để tự động xóa watermark hoặc các chi tiết không mong muốn' : 'Use AI to automatically remove watermarks or unwanted details'}>
        {isCleaning ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> : <SparklesIcon className="h-5 w-5" />}
        {isCleaning ? (language === 'vi' ? 'Đang xử lý...' : 'Processing...') : (language === 'vi' ? 'Xoá Watermark' : 'Remove Watermark')}
      </button>

      <button onClick={handleAnalyze} disabled={!selectedImageSrc} className="flex items-center gap-2 px-4 py-2 bg-neutral-800 rounded-md hover:bg-neutral-700 font-semibold transition-colors disabled:opacity-50" title={language === 'vi' ? 'Nhận phân tích từ AI về điểm mạnh và điểm yếu của ảnh' : 'Get an AI analysis of the image\'s strengths and weaknesses'}>
        <MagnifyingGlassIcon className="h-5 w-5" />
        {language === 'vi' ? 'Phân tích' : 'Analyze'}
      </button>
      <button onClick={handleDelete} disabled={!selectedImageSrc} className="flex items-center gap-2 px-4 py-2 bg-red-900/50 text-red-300 rounded-md hover:bg-red-800/50 font-semibold transition-colors disabled:opacity-50" title={language === 'vi' ? 'Xóa ảnh đã chọn' : 'Delete selected image'}>
        <TrashIcon className="h-5 w-5" />
        {language === 'vi' ? 'Xóa' : 'Delete'}
      </button>
      <div className="relative">
        <button onClick={handleContinue} disabled={!selectedImageSrc} className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-black rounded-md hover:bg-amber-600 font-semibold transition-colors disabled:opacity-50" title={language === 'vi' ? 'Sử dụng ảnh này làm đầu vào cho một tính năng khác' : 'Use this image as input for another feature'}>
          <ContinueWithIcon className="h-5 w-5" />
          {language === 'vi' ? 'Tiếp tục với...' : 'Continue With...'}
        </button>
      </div>
    </div>
  );
};


export const MainPanel: React.FC<MainPanelProps> = ({
  language, feature, formState, imageFiles, features, onImageFilesChange, onImageCropped,
  generatedImages, generatedVideoUrl, generatedText, isLoading, isCleaning, error,
  maskingSettings, onMaskingSettingsChange, onMaskChange, activeMaskTool, onActiveMaskToolChange,
  prompt, onPromptChange, generationProgress, onContinueWith,
  mapLocation, onMapLocationChange, mapSelectionMode, onSelectionEnd, onSelectionCancel,
  pointsOfInterest, onAnalyzeImage, onCleanImage, onDeleteGeneratedImage, onOpenCamera, onToggleUserGuide,
  onStartNew,
  scaleReference, onScaleReferenceChange,
}) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('none');
  const [focusedImageIndex, setFocusedImageIndex] = useState<number | null>(null);
  const [sourceImageUrls, setSourceImageUrls] = useState<string[]>([]);
  const [deleteConfirmSrc, setDeleteConfirmSrc] = useState<string | null>(null);
  const prevGeneratedImages = useRef<string[] | null>(null);
  const [upscaleComparisonSource, setUpscaleComparisonSource] = useState<string | null>(null);
  const comparisonUrlRef = useRef<string | null>(null);
  
  // Pro Viewer States
  const [isInfoPanelOpen, setIsInfoPanelOpen] = useState(false);
  const [viewerMode, setViewerMode] = useState<'fit' | 'fill'>('fit');
  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });

  // Cleanup for object URLs
  useEffect(() => {
    return () => {
      if (comparisonUrlRef.current) {
        URL.revokeObjectURL(comparisonUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const isNewUpscaleResult = feature?.id === 'image-upscaling' && 
                               generatedImages && 
                               generatedImages.length > 0 && 
                               imageFiles.length > 0 &&
                               (!prevGeneratedImages.current || generatedImages[0] !== prevGeneratedImages.current[0]);

    if (isNewUpscaleResult) {
      if (comparisonUrlRef.current) {
        URL.revokeObjectURL(comparisonUrlRef.current);
      }
      const newUrl = URL.createObjectURL(imageFiles[0]);
      comparisonUrlRef.current = newUrl;
      setUpscaleComparisonSource(newUrl);
    } else if (feature?.id !== 'image-upscaling' || !generatedImages) {
      if (comparisonUrlRef.current) {
        URL.revokeObjectURL(comparisonUrlRef.current);
        comparisonUrlRef.current = null;
      }
      setUpscaleComparisonSource(null);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [generatedImages, feature?.id, imageFiles]);

  useEffect(() => {
    const urls = imageFiles.map(file => URL.createObjectURL(file));
    setSourceImageUrls(urls);

    return () => {
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [imageFiles]);
  
  useEffect(() => {
    const isDeletion = prevGeneratedImages.current && generatedImages &&
                       prevGeneratedImages.current.length > generatedImages.length &&
                       generatedImages.every(img => prevGeneratedImages.current!.includes(img));

    if (!isDeletion) {
        if (generatedImages && generatedImages.length > 0) {
            setSelectedImageIndex(0);
            // On new generations, consistently reset to grid view by default.
            // This fixes a bug where navigating images in focused view would reset the index to 0.
            setFocusedImageIndex(null);
        } else {
            setSelectedImageIndex(null);
            setFocusedImageIndex(null);
        }
        setActiveFilter('none');
    }
    
    prevGeneratedImages.current = generatedImages;
  }, [generatedImages]);
  
  const handlePrevImage = useCallback(() => {
    if (generatedImages && generatedImages.length > 1 && focusedImageIndex !== null) {
        const newIndex = (focusedImageIndex - 1 + generatedImages.length) % generatedImages.length;
        setFocusedImageIndex(newIndex);
        setSelectedImageIndex(newIndex); // Keep selection in sync
    }
  }, [generatedImages, focusedImageIndex]);

  const handleNextImage = useCallback(() => {
      if (generatedImages && generatedImages.length > 1 && focusedImageIndex !== null) {
          const newIndex = (focusedImageIndex + 1) % generatedImages.length;
          setFocusedImageIndex(newIndex);
          setSelectedImageIndex(newIndex); // Keep selection in sync
      }
  }, [generatedImages, focusedImageIndex]);
  
  const handleDeleteRequest = (src: string) => {
    setDeleteConfirmSrc(src);
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirmSrc || !generatedImages) return;

    const imageIndexToDelete = generatedImages.indexOf(deleteConfirmSrc);
    if (imageIndexToDelete === -1) {
        setDeleteConfirmSrc(null);
        return;
    }

    const newImageCount = generatedImages.length - 1;
    
    if (focusedImageIndex !== null) {
      if (newImageCount === 0) {
        setFocusedImageIndex(null);
      } else if (imageIndexToDelete === focusedImageIndex) {
        setFocusedImageIndex(Math.max(0, imageIndexToDelete - 1));
      } else if (imageIndexToDelete < focusedImageIndex) {
        setFocusedImageIndex(prev => (prev !== null ? prev - 1 : null));
      }
    }

    if (selectedImageIndex !== null) {
        if (newImageCount === 0) {
            setSelectedImageIndex(null);
        } else if (imageIndexToDelete === selectedImageIndex) {
            setSelectedImageIndex(Math.max(0, imageIndexToDelete - 1));
        } else if (imageIndexToDelete < selectedImageIndex) {
            setSelectedImageIndex(prev => (prev !== null ? prev - 1 : null));
        }
    }
    
    onDeleteGeneratedImage(deleteConfirmSrc);
    setDeleteConfirmSrc(null);
  };

  const handleViewModeChange = (mode: 'grid' | 'single') => {
    if (mode === 'grid') {
        setFocusedImageIndex(null);
    } else { // single
        setFocusedImageIndex(selectedImageIndex ?? 0);
    }
  };

  useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
          if (generatedImages && generatedImages.length > 1 && focusedImageIndex !== null) {
              if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  handlePrevImage();
              } else if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  handleNextImage();
              } else if (e.key === 'Escape') {
                  e.preventDefault();
                  setFocusedImageIndex(null);
              }
          }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
  }, [generatedImages, focusedImageIndex, handlePrevImage, handleNextImage]);


  const renderContent = () => {
    if (feature?.id === 'freehand-sketch') {
      return <SketchCanvas language={language} onContinueWith={onContinueWith} />;
    }

    if (feature?.id === 'site-analysis') {
        return <MapDisplay 
            language={language} 
            mapLocation={mapLocation} 
            onMapLocationChange={onMapLocationChange} 
            selectionMode={mapSelectionMode}
            onSelectionEnd={onSelectionEnd}
            onSelectionCancel={onSelectionCancel}
            pointsOfInterest={pointsOfInterest}
        />;
    }

    if (feature?.id === '360-photo-tour') {
        const tourImages = formState.tour_images || [];
        if (tourImages.length > 0) {
            return <PhotoTourViewer images={tourImages} language={language} />
        }
        return (
            <div className="flex flex-col items-center justify-center h-full text-neutral-600 p-8 text-center">
                <CameraIcon className="h-24 w-24 mb-4" />
                <h2 className="text-2xl font-bold text-neutral-400">{feature[`name_${language}`]}</h2>
                <p className="mt-2 max-w-md">{language === 'vi' ? 'Sử dụng bảng điều khiển để tải lên các ảnh 360° của bạn để bắt đầu chuyến tham quan.' : 'Use the control panel to upload your 360° images to start the tour.'}</p>
            </div>
        );
    }

    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-neutral-400">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400 mb-4"></div>
          <p className="text-lg font-semibold">{generationProgress || (language === 'vi' ? 'Đang xử lý...' : 'Processing...')}</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center h-full p-8">
            <div className="bg-red-900/30 border border-red-500/50 text-red-300 p-6 rounded-lg text-center">
                <h3 className="text-lg font-bold mb-2">{language === 'vi' ? 'Đã xảy ra lỗi' : 'An Error Occurred'}</h3>
                <p className="text-sm">{error}</p>
            </div>
        </div>
      );
    }
    
    if (generatedVideoUrl) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-black">
          <video src={generatedVideoUrl} controls autoPlay loop className="max-w-full max-h-full object-contain" />
        </div>
      );
    }

    if (feature?.id === 'image-upscaling' && generatedImages && generatedImages.length > 0 && upscaleComparisonSource) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-4">
          <div className="flex-1 w-full overflow-hidden p-2">
            <ImageCompareSlider 
              beforeSrc={upscaleComparisonSource}
              afterSrc={generatedImages[0]}
              language={language}
            />
          </div>
          <div className="flex-shrink-0 flex flex-wrap justify-center gap-4 bg-neutral-900/50 p-2 rounded-lg backdrop-blur-sm border border-neutral-700/50">
            <GeneratedImageActions
              language={language}
              generatedImages={generatedImages}
              selectedImageSrc={generatedImages[0]}
              onContinueWith={onContinueWith}
              prompt={prompt}
              featureId={feature?.id || ''}
              onAnalyzeImage={onAnalyzeImage}
              onCleanImage={onCleanImage}
              onDeleteImage={handleDeleteRequest}
              isCleaning={isCleaning}
              activeFilter={'none'}
              onStartNew={onStartNew}
            />
          </div>
        </div>
      );
    }

    if (generatedImages && generatedImages.length > 0) {
      // SINGLE FOCUSED/CAROUSEL IMAGE VIEW for multiple images
      if (focusedImageIndex !== null) {
        return (
          <div className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden bg-neutral-950/90 backdrop-blur-md">
            
            {/* Top Toolbar */}
            <div className="absolute top-4 left-4 right-4 z-20 flex justify-between items-center pointer-events-none">
                <div className="flex items-center gap-2 pointer-events-auto bg-neutral-900/80 backdrop-blur-sm p-1.5 rounded-lg border border-neutral-700/50 shadow-xl">
                    <button 
                        onClick={() => setFocusedImageIndex(null)}
                        className="p-2 bg-neutral-800 rounded-md text-neutral-300 hover:text-white hover:bg-neutral-700 transition-colors"
                        title={language === 'vi' ? 'Quay lại lưới' : 'Back to Grid'}
                    >
                        <ViewGridIcon className="h-5 w-5" />
                    </button>
                    <div className="h-6 w-px bg-neutral-700 mx-1"></div>
                    <button onClick={() => setTransform(prev => ({...prev, scale: Math.min(10, prev.scale * 1.2)}))} className="p-2 text-neutral-300 hover:text-white hover:bg-neutral-700 rounded-md"><ZoomInIcon className="h-5 w-5"/></button>
                    <button onClick={() => setTransform(prev => ({...prev, scale: Math.max(0.5, prev.scale / 1.2)}))} className="p-2 text-neutral-300 hover:text-white hover:bg-neutral-700 rounded-md"><ZoomOutIcon className="h-5 w-5"/></button>
                    <button 
                        onClick={() => setViewerMode(viewerMode === 'fit' ? 'fill' : 'fit')}
                        className="p-2 text-neutral-300 hover:text-white hover:bg-neutral-700 rounded-md"
                        title={viewerMode === 'fit' ? (language === 'vi' ? 'Toàn màn hình (Fill)' : 'Fill Screen') : (language === 'vi' ? 'Vừa màn hình (Fit)' : 'Fit to Screen')}
                    >
                        {viewerMode === 'fit' ? <MaximizeIcon className="h-5 w-5" /> : <MinimizeIcon className="h-5 w-5" />}
                    </button>
                </div>

                <div className="flex items-center gap-2 pointer-events-auto bg-neutral-900/80 backdrop-blur-sm p-1.5 rounded-lg border border-neutral-700/50 shadow-xl">
                    <FilterControls language={language} activeFilter={activeFilter} onFilterChange={setActiveFilter} />
                    <div className="h-6 w-px bg-neutral-700 mx-1"></div>
                    <button 
                        onClick={() => setIsInfoPanelOpen(p => !p)}
                        className={`p-2 rounded-md transition-colors ${isInfoPanelOpen ? 'bg-amber-500 text-black' : 'text-neutral-300 hover:text-white hover:bg-neutral-700'}`}
                        title={language === 'vi' ? 'Thông tin ảnh' : 'Image Info'}
                    >
                        <InfoIcon className="h-5 w-5" />
                    </button>
                </div>
            </div>

            {/* Main Image Area */}
            <div className="flex-1 w-full overflow-hidden relative">
              <ZoomableImage 
                  src={generatedImages[focusedImageIndex]} 
                  alt={`Focused image ${focusedImageIndex + 1}`} 
                  viewMode={viewerMode}
                  scale={transform.scale}
                  position={{ x: transform.x, y: transform.y }}
                  onTransformChange={(scale, position) => setTransform({ scale, x: position.x, y: position.y })}
                  style={{ filter: activeFilter }}
                  onDoubleClick={() => setTransform({ scale: 1, x: 0, y: 0 })}
              />
              
              {/* Navigation Arrows */}
              {generatedImages.length > 1 && (
                <>
                  <button 
                    onClick={handlePrevImage} 
                    className="absolute left-4 top-1/2 -translate-y-1/2 z-10 p-3 bg-black/30 backdrop-blur-sm rounded-full text-white/70 hover:text-white hover:bg-black/50 transition-all border border-white/10 hover:border-white/30 group"
                  >
                    <ChevronLeftIcon className="h-8 w-8 group-hover:scale-110 transition-transform" />
                  </button>
                  <button 
                    onClick={handleNextImage} 
                    className="absolute right-4 top-1/2 -translate-y-1/2 z-10 p-3 bg-black/30 backdrop-blur-sm rounded-full text-white/70 hover:text-white hover:bg-black/50 transition-all border border-white/10 hover:border-white/30 group"
                  >
                    <ChevronRightIcon className="h-8 w-8 group-hover:scale-110 transition-transform" />
                  </button>
                </>
              )}
            </div>

            {/* Bottom Actions Bar */}
             <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 pointer-events-auto bg-neutral-900/90 backdrop-blur-md p-2 rounded-xl border border-neutral-700/50 shadow-2xl flex flex-col gap-3 items-center">
                {generatedImages.length > 1 && (
                    <Filmstrip 
                        images={generatedImages} 
                        selectedIndex={focusedImageIndex} 
                        onSelect={(idx) => { setFocusedImageIndex(idx); setSelectedImageIndex(idx); }} 
                    />
                )}
                <div className="w-full h-px bg-neutral-800"></div>
                <GeneratedImageActions
                    language={language}
                    generatedImages={generatedImages}
                    selectedImageSrc={generatedImages[focusedImageIndex]}
                    onContinueWith={onContinueWith}
                    prompt={prompt}
                    featureId={feature?.id || ''}
                    onAnalyzeImage={onAnalyzeImage}
                    onCleanImage={onCleanImage}
                    onDeleteImage={handleDeleteRequest}
                    isCleaning={isCleaning}
                    activeFilter={activeFilter}
                    onStartNew={onStartNew}
                />
             </div>

             {/* Info Panel */}
             {isInfoPanelOpen && (
                 <ImageViewerInfo 
                    language={language}
                    prompt={prompt}
                    feature={feature}
                    onClose={() => setIsInfoPanelOpen(false)}
                 />
             )}
          </div>
        );
      }
      
      // GRID VIEW for multiple images
      if (generatedImages.length > 1) {
        return (
          <div className="w-full h-full flex flex-col p-4 gap-4">
              <div className="flex-1 overflow-y-auto">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {generatedImages.map((src, index) => (
                          <div 
                            key={index} 
                            className="relative aspect-square cursor-pointer group rounded-lg overflow-hidden border border-neutral-800 bg-black/40 hover:border-amber-500/50 transition-all"
                            onClick={() => setSelectedImageIndex(index)}
                            onDoubleClick={() => setFocusedImageIndex(index)}
                          >
                            <img src={src} alt={`Generated ${index + 1}`} className="w-full h-full object-contain"/>
                            {selectedImageIndex === index && (
                                <div className="absolute inset-0 ring-2 ring-amber-500 rounded-lg pointer-events-none bg-amber-500/5"></div>
                            )}
                             <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center flex-col gap-2 pointer-events-none backdrop-blur-[2px]">
                                <MagnifyingGlassIcon className="h-8 w-8 text-white drop-shadow-lg"/>
                                <span className="text-xs text-white/90 font-medium">{language === 'vi' ? 'Nháy đúp để xem' : 'Double-click to view'}</span>
                            </div>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteRequest(src);
                                }}
                                className="absolute top-2 right-2 p-1.5 bg-black/60 text-white rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all z-10"
                                title={language === 'vi' ? 'Xóa ảnh' : 'Delete image'}
                            >
                                <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                      ))}
                  </div>
              </div>
               <div className="flex-shrink-0 flex flex-wrap justify-center items-center gap-4 p-3 bg-neutral-900/80 backdrop-blur-sm rounded-xl border border-neutral-700/50">
                   <ViewModeToggle
                       language={language}
                       viewMode="grid"
                       onViewModeChange={handleViewModeChange}
                   />
                   <div className="h-8 w-px bg-neutral-700 mx-2"></div>
                   <GeneratedImageActions
                    language={language}
                    generatedImages={generatedImages}
                    selectedImageSrc={selectedImageIndex !== null ? generatedImages[selectedImageIndex] : null}
                    onContinueWith={onContinueWith}
                    prompt={prompt}
                    featureId={feature?.id || ''}
                    onAnalyzeImage={onAnalyzeImage}
                    onCleanImage={onCleanImage}
                    onDeleteImage={handleDeleteRequest}
                    isCleaning={isCleaning}
                    activeFilter={'none'} // No filter controls in grid view
                    onStartNew={onStartNew}
                  />
               </div>
          </div>
        );
      }

      // Single generated image view (Use the focused view layout for consistency even if just 1 image)
      if (generatedImages.length === 1) {
          // Force focused view logic without navigation for single image
          const singleImageIndex = 0;
          
          return (
          <div className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden bg-neutral-950/90 backdrop-blur-md">
            
            {/* Top Toolbar */}
            <div className="absolute top-4 left-4 right-4 z-20 flex justify-between items-center pointer-events-none">
                <div className="flex items-center gap-2 pointer-events-auto bg-neutral-900/80 backdrop-blur-sm p-1.5 rounded-lg border border-neutral-700/50 shadow-xl">
                    <button onClick={() => setTransform(prev => ({...prev, scale: Math.min(10, prev.scale * 1.2)}))} className="p-2 text-neutral-300 hover:text-white hover:bg-neutral-700 rounded-md"><ZoomInIcon className="h-5 w-5"/></button>
                    <button onClick={() => setTransform(prev => ({...prev, scale: Math.max(0.5, prev.scale / 1.2)}))} className="p-2 text-neutral-300 hover:text-white hover:bg-neutral-700 rounded-md"><ZoomOutIcon className="h-5 w-5"/></button>
                    <button 
                        onClick={() => setViewerMode(viewerMode === 'fit' ? 'fill' : 'fit')}
                        className="p-2 text-neutral-300 hover:text-white hover:bg-neutral-700 rounded-md"
                        title={viewerMode === 'fit' ? (language === 'vi' ? 'Toàn màn hình (Fill)' : 'Fill Screen') : (language === 'vi' ? 'Vừa màn hình (Fit)' : 'Fit to Screen')}
                    >
                        {viewerMode === 'fit' ? <MaximizeIcon className="h-5 w-5" /> : <MinimizeIcon className="h-5 w-5" />}
                    </button>
                </div>

                <div className="flex items-center gap-2 pointer-events-auto bg-neutral-900/80 backdrop-blur-sm p-1.5 rounded-lg border border-neutral-700/50 shadow-xl">
                    <FilterControls language={language} activeFilter={activeFilter} onFilterChange={setActiveFilter} />
                    <div className="h-6 w-px bg-neutral-700 mx-1"></div>
                    <button 
                        onClick={() => setIsInfoPanelOpen(p => !p)}
                        className={`p-2 rounded-md transition-colors ${isInfoPanelOpen ? 'bg-amber-500 text-black' : 'text-neutral-300 hover:text-white hover:bg-neutral-700'}`}
                        title={language === 'vi' ? 'Thông tin ảnh' : 'Image Info'}
                    >
                        <InfoIcon className="h-5 w-5" />
                    </button>
                </div>
            </div>

            {/* Main Image Area */}
            <div className="flex-1 w-full overflow-hidden relative">
              <ZoomableImage 
                  src={generatedImages[singleImageIndex]} 
                  alt={`Generated Image`} 
                  viewMode={viewerMode}
                  scale={transform.scale}
                  position={{ x: transform.x, y: transform.y }}
                  onTransformChange={(scale, position) => setTransform({ scale, x: position.x, y: position.y })}
                  style={{ filter: activeFilter }}
                  onDoubleClick={() => setTransform({ scale: 1, x: 0, y: 0 })}
              />
            </div>

            {/* Bottom Actions Bar */}
             <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 pointer-events-auto bg-neutral-900/90 backdrop-blur-md p-2 rounded-xl border border-neutral-700/50 shadow-2xl flex flex-col gap-3 items-center">
                <GeneratedImageActions
                    language={language}
                    generatedImages={generatedImages}
                    selectedImageSrc={generatedImages[singleImageIndex]}
                    onContinueWith={onContinueWith}
                    prompt={prompt}
                    featureId={feature?.id || ''}
                    onAnalyzeImage={onAnalyzeImage}
                    onCleanImage={onCleanImage}
                    onDeleteImage={handleDeleteRequest}
                    isCleaning={isCleaning}
                    activeFilter={activeFilter}
                    onStartNew={onStartNew}
                />
             </div>

             {/* Info Panel */}
             {isInfoPanelOpen && (
                 <ImageViewerInfo 
                    language={language}
                    prompt={prompt}
                    feature={feature}
                    onClose={() => setIsInfoPanelOpen(false)}
                 />
             )}
          </div>
        );
      }
    }
    
    const needsMaskEditor = feature?.controls.some(c => c.type === 'masking-tool');

    if (imageFiles.length > 0) {
        if (needsMaskEditor) {
            return (
                <MaskEditor
                  feature={feature}
                  imageFile={imageFiles[0]}
                  settings={maskingSettings}
                  onSettingsChange={onMaskingSettingsChange}
                  onMaskChange={onMaskChange}
                  activeTool={activeMaskTool}
                  onActiveToolChange={onActiveMaskToolChange}
                  onImageCropped={onImageCropped}
                  prompt={prompt}
                  onPromptChange={onPromptChange}
                  language={language}
                  onImageFilesChange={onImageFilesChange}
                  onOpenCamera={onOpenCamera}
                  scaleReference={scaleReference}
                  onScaleReferenceChange={onScaleReferenceChange}
                />
            );
        }

        // Display uploaded source images for other features
        if (sourceImageUrls.length === 1) {
            return (
                <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-4">
                    <div className="flex-1 w-full overflow-hidden">
                        <img src={sourceImageUrls[0]} alt={language === 'vi' ? 'Ảnh đã tải lên' : 'Uploaded image'} className="w-full h-full object-contain rounded-md" />
                    </div>
                    <div className="flex-shrink-0 text-center">
                        <p className="text-sm text-neutral-400">
                            {language === 'vi' 
                                ? `Ảnh nguồn đã tải lên. Sẵn sàng để tạo.`
                                : `Source image uploaded. Ready to generate.`
                            }
                        </p>
                    </div>
                </div>
            );
        } else { // Multiple images
            return (
                <div className="w-full h-full flex flex-col p-4 gap-4">
                    <div className="flex-1 overflow-y-auto">
                        <div className="grid grid-cols-2 gap-4">
                            {sourceImageUrls.map((src, index) => (
                                <div key={index} className="relative aspect-square group">
                                    <img src={src} alt={`Uploaded ${index + 1}`} className="w-full h-full object-contain rounded-md bg-black/20"/>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="flex-shrink-0 text-center">
                         <p className="text-sm text-neutral-400">
                            {language === 'vi' 
                                ? `${imageFiles.length} ảnh nguồn đã tải lên. Sẵn sàng để tạo.`
                                : `${imageFiles.length} source images uploaded. Ready to generate.`
                            }
                        </p>
                    </div>
                </div>
            );
        }
    }
    
    const guide = feature && GUIDE_CONTENT[feature.id]?.[language];

    return (
      <div className="flex flex-col items-center justify-center h-full text-neutral-600 p-8 text-center">
        {guide ? (
            <div className="max-w-xl bg-neutral-900/40 p-6 rounded-lg border border-neutral-800 animate-fade-in">
                <div className="flex items-center gap-4 mb-4">
                     <div className="p-3 bg-neutral-800 rounded-md">
                        <FeatureIcon id={feature.id} className="h-8 w-8 text-amber-400" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-white text-left">{feature[`name_${language}`]}</h3>
                        <p className="text-neutral-400 text-left text-sm">{feature[`description_${language}`]}</p>
                    </div>
                </div>
                <div className="border-t border-neutral-700 my-4"></div>
                <div className="text-left text-neutral-300 space-y-2 text-sm">
                    <h4 className="font-bold text-amber-400 mb-2">{language === 'vi' ? 'Mẹo nhanh' : 'Quick Tip'}</h4>
                    <SimpleMarkdownRenderer text={guide.steps[0]} /> 
                </div>
                <button 
                    onClick={onToggleUserGuide}
                    className="mt-6 px-4 py-2 bg-neutral-800 text-amber-400 font-semibold rounded-md hover:bg-neutral-700 transition-colors flex items-center gap-2"
                >
                    <BookOpenIcon className="h-5 w-5"/>
                    {language === 'vi' ? 'Xem Hướng dẫn đầy đủ' : 'Read Full Guide'}
                </button>
            </div>
        ) : (
            <>
                <CubeIcon className="h-24 w-24 mb-4" />
                <h2 className="text-2xl font-bold text-neutral-400">{feature ? feature[`name_${language}`] : (language === 'vi' ? 'Sẵn sàng Sáng tạo' : 'Ready to Create')}</h2>
                <p className="mt-2 max-w-md">{language === 'vi' ? 'Sử dụng các điều khiển để mô tả ý tưởng của bạn, sau đó nhấn "Tạo" để bắt đầu.' : 'Use the controls to describe your vision, then press "Generate" to begin.'}</p>
            </>
        )}
      </div>
    );
  };

  return (
    <div className="w-full h-full relative">
      {renderContent()}

      {/* Delete Confirmation Modal */}
      {deleteConfirmSrc && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 max-w-sm w-full shadow-2xl animate-fade-in">
            <h3 className="text-xl font-bold text-white mb-2">
              {language === 'vi' ? 'Xóa ảnh này?' : 'Delete this image?'}
            </h3>
            <p className="text-neutral-400 mb-6 text-sm">
              {language === 'vi' 
                ? 'Hành động này không thể hoàn tác. Ảnh sẽ bị xóa khỏi kết quả hiện tại.' 
                : 'This action cannot be undone. The image will be removed from current results.'}
            </p>
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setDeleteConfirmSrc(null)}
                className="px-4 py-2 rounded-md text-neutral-300 hover:bg-neutral-800 transition-colors"
              >
                {language === 'vi' ? 'Hủy' : 'Cancel'}
              </button>
              <button 
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-md bg-red-600/20 text-red-500 hover:bg-red-600 hover:text-white transition-colors font-medium"
              >
                {language === 'vi' ? 'Xóa' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};