import React, { useState, useRef, useEffect, useMemo } from 'react';
import { AngleBatchItem, Language, CustomAnglePreset, CustomAngleCategory, GenerationFormState } from '../types';
import { FrontViewIcon, SideViewIcon, TopDownViewIcon, ThreeQuarterViewIcon, TrashIcon, BookOpenIcon, XIcon, LowAngleIcon, HighAngleIcon, HomeIcon, SparklesIcon, MagnifyingGlassIcon } from './Icons';

interface AngleSelector3DProps {
  language: Language;
  angleBatch: AngleBatchItem[];
  onAngleBatchChange: (batch: AngleBatchItem[]) => void;
  customAnglePresets: CustomAnglePreset[];
  customAngleCategories: CustomAngleCategory[];
  formState: GenerationFormState;
  onFormStateChange: (field: string, value: any) => void;
  suggestedAngles: AngleBatchItem[];
  isSuggestingAngles: boolean;
  onSuggestAngles: () => void;
}

const Slider: React.FC<{ label: string; value: number; onChange: (value: number) => void; min: number; max: number; unit: string; }> = ({ label, value, onChange, min, max, unit }) => (
    <div>
        <div className="flex justify-between items-center text-xs mb-1">
            <label className="text-neutral-400">{label}</label>
            <span className="font-mono text-neutral-200">{value.toFixed(0)}{unit}</span>
        </div>
        <input type="range" min={min} max={max} value={value} onChange={e => onChange(Number(e.target.value))} className="w-full h-1.5 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-amber-500"/>
    </div>
);

const AnglePresetLibraryModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSelect: (preset: CustomAnglePreset) => void;
    categories: CustomAngleCategory[];
    presets: CustomAnglePreset[];
    language: Language;
}> = ({ isOpen, onClose, onSelect, categories, presets, language }) => {
    const [activeTab, setActiveTab] = useState(categories[0]?.id || '');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (isOpen && categories.length > 0) {
            setActiveTab(categories[0].id);
            setSearchTerm('');
        }
    }, [isOpen, categories]);

    const filteredPresets = useMemo(() => {
        const lowercasedTerm = searchTerm.toLowerCase();
        return presets.filter(p => 
            p.category === activeTab &&
            (!searchTerm ||
             p.name_en.toLowerCase().includes(lowercasedTerm) ||
             p.name_vi.toLowerCase().includes(lowercasedTerm) ||
             p.prompt.toLowerCase().includes(lowercasedTerm))
        );
    }, [presets, activeTab, searchTerm]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-neutral-900 w-full max-w-3xl h-full max-h-[80vh] rounded-lg border border-neutral-700 flex flex-col" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-neutral-800 flex items-center justify-between flex-shrink-0">
                    <h3 className="text-lg font-bold text-white">{language === 'vi' ? 'Thư viện góc chụp' : 'Angle Preset Library'}</h3>
                    <button onClick={onClose}><XIcon className="h-6 w-6 text-neutral-400 hover:text-white" /></button>
                </header>
                <div className="p-4 flex-shrink-0 border-b border-neutral-800 space-y-3">
                    <div className="relative">
                        <MagnifyingGlassIcon className="h-5 w-5 text-neutral-500 absolute top-1/2 left-3 -translate-y-1/2 pointer-events-none" />
                        <input
                            type="text"
                            placeholder={language === 'vi' ? 'Tìm kiếm góc chụp...' : 'Search angles...'}
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full p-2 pl-10 bg-neutral-800 border border-neutral-700 rounded-md focus:ring-2 focus:ring-amber-500 text-white"
                        />
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 -mb-2" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                        {categories.map(cat => (
                            <button 
                                key={cat.id} 
                                onClick={() => setActiveTab(cat.id)}
                                className={`flex-shrink-0 px-3 py-1.5 text-sm rounded-full transition-colors ${activeTab === cat.id ? 'bg-amber-500 text-black font-semibold' : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'}`}
                            >
                                {cat[`name_${language}`]}
                            </button>
                        ))}
                         <style>{`div::-webkit-scrollbar { display: none; }`}</style>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4">
                    {filteredPresets.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {filteredPresets.map(preset => (
                                <button key={preset.id} onClick={() => onSelect(preset)} className="p-3 text-left bg-neutral-800/50 rounded-md hover:bg-amber-500/10 border border-transparent hover:border-amber-500/50 transition-colors h-full flex flex-col justify-between">
                                    <div>
                                        <p className="font-semibold text-sm text-neutral-200">{language === 'vi' ? preset.name_vi : preset.name_en}</p>
                                        <p className="text-xs text-neutral-400 mt-1 line-clamp-2">{preset.prompt}</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-full text-neutral-500">
                            <p>{language === 'vi' ? 'Không tìm thấy góc chụp nào.' : 'No angle presets found.'}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export const AngleSelector3D: React.FC<AngleSelector3DProps> = ({ language, angleBatch, onAngleBatchChange, customAnglePresets, customAngleCategories, formState, onFormStateChange, suggestedAngles, isSuggestingAngles, onSuggestAngles }) => {
    const [yaw, setYaw] = useState(0); // Horizontal rotation
    const [pitch, setPitch] = useState(0); // Vertical rotation
    const [distance, setDistance] = useState(65); // Zoom level
    const [isDragging, setIsDragging] = useState(false);
    const [isLibraryOpen, setIsLibraryOpen] = useState(false);
    const [customAnglePrompt, setCustomAnglePrompt] = useState('');
    const dragStart = useRef({ x: 0, y: 0, yaw: 0, pitch: 0 });
    const cubeRef = useRef<HTMLDivElement>(null);

    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        dragStart.current = { x: e.clientX, y: e.clientY, yaw, pitch };
        if (cubeRef.current) cubeRef.current.style.transition = 'none';
    };

    const handleMouseMove = (e: MouseEvent) => {
        if (!isDragging) return;
        const dx = e.clientX - dragStart.current.x;
        const dy = e.clientY - dragStart.current.y;
        const newYaw = dragStart.current.yaw - dx * 0.5;
        const newPitch = Math.max(-90, Math.min(90, dragStart.current.pitch + dy * 0.5));
        setYaw(newYaw);
        setPitch(newPitch);
    };

    const handleMouseUp = () => {
        setIsDragging(false);
        if (cubeRef.current) cubeRef.current.style.transition = 'transform 0.3s ease';
    };

    useEffect(() => {
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isDragging]);
    
    const setKeyAngle = (y: number, p: number, d: number) => {
        setYaw(y);
        setPitch(p);
        setDistance(d);
    };
    
    const getAngleName = (p: number, y: number): string => {
        const pitchName = p > 20 ? (language === 'vi' ? 'Góc Thấp' : 'Low') 
                        : p < -20 ? (language === 'vi' ? 'Góc Cao' : 'High') 
                        : (language === 'vi' ? 'Ngang Tầm mắt' : 'Eye-Level');
        
        const normYaw = (y % 360 + 360) % 360;
        let yawName = (language === 'vi' ? 'Trước' : 'Front');
        if (normYaw > 22.5 && normYaw <= 67.5) yawName = (language === 'vi' ? 'Trước-Phải' : 'Front-Right');
        else if (normYaw > 67.5 && normYaw <= 112.5) yawName = (language === 'vi' ? 'Phải' : 'Right');
        else if (normYaw > 112.5 && normYaw <= 157.5) yawName = (language === 'vi' ? 'Sau-Phải' : 'Back-Right');
        else if (normYaw > 157.5 && normYaw <= 202.5) yawName = (language === 'vi' ? 'Sau' : 'Back');
        else if (normYaw > 202.5 && normYaw <= 247.5) yawName = (language === 'vi' ? 'Sau-Trái' : 'Back-Left');
        else if (normYaw > 247.5 && normYaw <= 292.5) yawName = (language === 'vi' ? 'Trái' : 'Left');
        else if (normYaw > 292.5 && normYaw <= 337.5) yawName = (language === 'vi' ? 'Trước-Trái' : 'Front-Left');
        
        return `${pitchName} / ${yawName}`;
    }

    const handleAddToBatch = () => {
        const name = getAngleName(pitch, yaw);
        const prompt = `photographic angle: ${name.replace(' / ', ', ').toLowerCase()}`;
        const newItem: AngleBatchItem = {
            id: `angle-${Date.now()}`,
            yaw, pitch, distance,
            name: name,
            prompt: prompt,
        };
        onAngleBatchChange([...angleBatch, newItem]);
    };
    
    const handleAddCustomAngle = () => {
        if (customAnglePrompt.trim()) {
            const newItem: AngleBatchItem = {
                id: `custom-${Date.now()}`,
                name: language === 'vi' ? 'Góc tùy chỉnh' : 'Custom Angle',
                prompt: customAnglePrompt.trim(),
            };
            onAngleBatchChange([...angleBatch, newItem]);
            setCustomAnglePrompt('');
        }
    };
    
    const handleAddSuggestionToBatch = (suggestion: AngleBatchItem) => {
        onAngleBatchChange([...angleBatch, { ...suggestion, id: `sugg-${Date.now()}` }]);
    };

    const handleAddPresetToBatch = (preset: CustomAnglePreset) => {
        const newItem: AngleBatchItem = {
            id: preset.id + `-${Date.now()}`,
            name: language === 'vi' ? preset.name_vi : preset.name_en,
            prompt: preset.prompt,
        };
        onAngleBatchChange([...angleBatch, newItem]);
        setIsLibraryOpen(false);
    };
    
    const handleRemoveFromBatch = (id: string) => {
        onAngleBatchChange(angleBatch.filter(item => item.id !== id));
    };

    const PresetButton: React.FC<{ title: string; onClick: () => void; children: React.ReactNode }> = ({ title, onClick, children }) => (
        <button onClick={onClick} title={title} className="p-2 bg-neutral-800 rounded-md hover:bg-neutral-700 flex flex-col items-center text-xs aspect-square justify-center text-neutral-300">
            {children}
        </button>
    );

    return (
        <div className="space-y-4">
            <div className="bg-neutral-900/50 rounded-lg p-4" style={{ perspective: '800px' }}>
                <div 
                    ref={cubeRef}
                    onMouseDown={handleMouseDown}
                    className="w-24 h-24 mx-auto cursor-grab"
                    style={{ 
                        transformStyle: 'preserve-3d', 
                        transform: `scale(${distance / 100}) rotateX(${-pitch}deg) rotateY(${yaw}deg) ` ,
                        transition: 'transform 0.3s ease'
                    }}
                >
                    <div className="absolute w-24 h-24 border border-neutral-600 bg-black/30 text-white flex items-center justify-center" style={{ transform: 'rotateY(0deg) translateZ(48px)'}}>F</div>
                    <div className="absolute w-24 h-24 border border-neutral-600 bg-black/30" style={{ transform: 'rotateY(180deg) translateZ(48px)'}}></div>
                    <div className="absolute w-24 h-24 border border-neutral-600 bg-black/30 text-white flex items-center justify-center" style={{ transform: 'rotateY(90deg) translateZ(48px)'}}>R</div>
                    <div className="absolute w-24 h-24 border border-neutral-600 bg-black/30 text-white flex items-center justify-center" style={{ transform: 'rotateY(-90deg) translateZ(48px)'}}>L</div>
                    <div className="absolute w-24 h-24 border border-neutral-600 bg-black/30 text-white flex items-center justify-center" style={{ transform: 'rotateX(90deg) translateZ(48px)'}}>T</div>
                    <div className="absolute w-24 h-24 border border-neutral-600 bg-black/30" style={{ transform: 'rotateX(-90deg) translateZ(48px)'}}></div>
                </div>
            </div>

            <div className="space-y-3 px-1">
                <Slider label={language === 'vi' ? 'Góc ngang' : 'Horizontal'} value={yaw} onChange={setYaw} min={-180} max={180} unit="°" />
                <Slider label={language === 'vi' ? 'Góc dọc' : 'Vertical'} value={pitch} onChange={setPitch} min={-90} max={90} unit="°" />
                <Slider label={language === 'vi' ? 'Khoảng cách' : 'Distance'} value={distance} onChange={setDistance} min={10} max={100} unit="%" />
            </div>

            <div className="grid grid-cols-3 gap-2">
                <PresetButton title={language === 'vi' ? 'Góc thấp' : 'Low Angle'} onClick={() => setKeyAngle(0, 25, 60)}>
                    <LowAngleIcon className="h-5 w-5 mb-1"/>{language === 'vi' ? 'Góc thấp' : 'Low Angle'}
                </PresetButton>
                <PresetButton title={language === 'vi' ? 'Nhìn thẳng' : 'Front View'} onClick={() => setKeyAngle(0, 0, 70)}>
                    <FrontViewIcon className="h-5 w-5 mb-1"/>{language === 'vi' ? 'Trước' : 'Front'}
                </PresetButton>
                <PresetButton title={language === 'vi' ? 'Góc cao' : 'High Angle'} onClick={() => setKeyAngle(0, -25, 70)}>
                    <HighAngleIcon className="h-5 w-5 mb-1"/>{language === 'vi' ? 'Góc cao' : 'High Angle'}
                </PresetButton>
                
                <PresetButton title={language === 'vi' ? 'Nhìn bên (Trái)' : 'Side View (Left)'} onClick={() => setKeyAngle(90, 0, 70)}>
                    <SideViewIcon className="h-5 w-5 mb-1"/>{language === 'vi' ? 'Trái' : 'Left'}
                </PresetButton>
                <PresetButton title="3/4 View" onClick={() => setKeyAngle(-45, -15, 75)}>
                    <ThreeQuarterViewIcon className="h-5 w-5 mb-1"/>3/4 View
                </PresetButton>
                <PresetButton title={language === 'vi' ? 'Nhìn bên (Phải)' : 'Side View (Right)'} onClick={() => setKeyAngle(-90, 0, 70)}>
                    <SideViewIcon className="h-5 w-5 mb-1" style={{transform: 'scaleX(-1)'}}/>{language === 'vi' ? 'Phải' : 'Right'}
                </PresetButton>
                
                <PresetButton title={language === 'vi' ? 'Tầm nhìn đường phố' : 'Street-Level'} onClick={() => setKeyAngle(20, 5, 75)}>
                    <HomeIcon className="h-5 w-5 mb-1"/>{language === 'vi' ? 'Đường phố' : 'Street'}
                </PresetButton>
                 <PresetButton title={language === 'vi' ? 'Tầm nhìn mắt chim' : 'Bird\'s Eye View'} onClick={() => setKeyAngle(0, -70, 85)}>
                    <TopDownViewIcon className="h-5 w-5 mb-1"/>{language === 'vi' ? 'Mắt chim' : 'Bird\'s Eye'}
                </PresetButton>
                <button onClick={() => setIsLibraryOpen(true)} title={language === 'vi' ? 'Thư viện góc chụp' : 'Angle Library'} className="p-2 bg-neutral-800 rounded-md hover:bg-neutral-700 flex flex-col items-center text-xs aspect-square justify-center text-amber-400 border-2 border-neutral-800 hover:border-amber-500/50">
                    <BookOpenIcon className="h-5 w-5 mb-1"/>{language === 'vi' ? 'Thư viện' : 'Library'}
                </button>
            </div>
            
            <button onClick={handleAddToBatch} className="w-full py-2 bg-amber-500/20 text-amber-300 font-semibold rounded-md hover:bg-amber-500/30">
                {language === 'vi' ? 'Thêm góc hiện tại' : 'Add Current Angle'}
            </button>

            <div className="space-y-2">
                <label htmlFor="custom-angle-prompt" className="block text-xs font-medium text-neutral-400">
                    {language === 'vi' ? 'Hoặc viết mô tả góc chụp của bạn' : 'Or write your own angle prompt'}
                </label>
                <textarea
                    id="custom-angle-prompt"
                    value={customAnglePrompt}
                    onChange={e => setCustomAnglePrompt(e.target.value)}
                    rows={2}
                    placeholder={language === 'vi' ? 'VD: Cận cảnh chi tiết kết cấu vật liệu...' : 'e.g., A macro detail shot of the material texture...'}
                    className="w-full p-2 bg-neutral-800 border border-neutral-700 rounded-md text-sm focus:ring-2 focus:ring-amber-500"
                />
                <button
                    onClick={handleAddCustomAngle}
                    disabled={!customAnglePrompt.trim()}
                    className="w-full py-2 bg-neutral-700/50 text-neutral-200 font-semibold rounded-md hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {language === 'vi' ? 'Thêm góc tùy chỉnh' : 'Add Custom Angle'}
                </button>
            </div>

            <div className="mt-4 space-y-2">
                <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold uppercase text-neutral-400">{language === 'vi' ? 'Gợi ý từ AI' : 'AI Suggestions'}</h4>
                    <button 
                        onClick={() => onSuggestAngles()} 
                        disabled={isSuggestingAngles}
                        className="text-xs text-amber-400 hover:text-amber-300 disabled:opacity-50 flex items-center gap-1"
                    >
                        {isSuggestingAngles ? (
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-amber-400"></div>
                        ) : (
                             <SparklesIcon className="h-4 w-4" />
                        )}
                        {language === 'vi' ? 'Gợi ý mới' : 'Suggest'}
                    </button>
                </div>

                {isSuggestingAngles && suggestedAngles.length === 0 && (
                    <div className="text-center py-4 text-sm text-neutral-500">
                        {language === 'vi' ? 'AI đang phân tích...' : 'AI is thinking...'}
                    </div>
                )}

                {!isSuggestingAngles && suggestedAngles.length === 0 && (
                     <div className="text-center py-4 text-xs text-neutral-500">
                        {language === 'vi' ? 'Viết mô tả hoặc tải ảnh để nhận gợi ý góc chụp tự động.' : 'Write a prompt or upload an image to get automatic angle suggestions.'}
                    </div>
                )}
                
                {suggestedAngles.length > 0 && (
                    <div className="space-y-2">
                        {suggestedAngles.map(suggestion => (
                            <button 
                                key={suggestion.id}
                                onClick={() => handleAddSuggestionToBatch(suggestion)}
                                className="w-full text-left p-2 bg-neutral-800/50 rounded-md hover:bg-amber-500/10 border border-transparent hover:border-amber-500/30 transition-colors"
                                title={language === 'vi' ? `Thêm '${suggestion.name}' vào hàng đợi` : `Add '${suggestion.name}' to batch`}
                            >
                                <p className="font-semibold text-sm text-neutral-200">{suggestion.name}</p>
                                <p className="text-xs text-neutral-400 mt-1">{suggestion.prompt}</p>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {angleBatch.length > 0 && (
                <div className="space-y-2 mt-4 max-h-40 overflow-y-auto">
                    <h4 className="text-xs font-bold uppercase text-neutral-400">{language === 'vi' ? 'Hàng đợi' : 'Batch'}: {angleBatch.length}</h4>
                    {angleBatch.map(item => (
                        <div key={item.id} className="flex items-center justify-between p-2 bg-neutral-800/50 rounded-md text-sm">
                           <span className="text-neutral-200">{item.name} {item.yaw !== undefined && <span className="text-xs text-neutral-500">({item.yaw.toFixed(0)}°, {item.pitch?.toFixed(0)}°)</span>}</span>
                           <button onClick={() => handleRemoveFromBatch(item.id)} className="p-1 text-neutral-400 hover:text-red-400" title={language === 'vi' ? 'Xóa khỏi hàng đợi' : 'Remove from batch'}><TrashIcon className="h-4 w-4" /></button>
                        </div>
                    ))}
                </div>
            )}
            
            {angleBatch.length > 1 && (
                <div className="mt-4 p-2 bg-neutral-800/50 rounded-md">
                    <label className="flex items-center justify-between cursor-pointer text-sm">
                        <span className="text-neutral-200 font-medium">
                            {language === 'vi' ? 'Tạo dưới dạng Bảng ý tưởng' : 'Generate as Concept Sheet'}
                        </span>
                        <div className="relative">
                            <input 
                                type="checkbox" 
                                className="sr-only" 
                                checked={formState.generate_as_sheet || false}
                                onChange={e => onFormStateChange('generate_as_sheet', e.target.checked)}
                            />
                            <div className={`block w-10 h-6 rounded-full ${formState.generate_as_sheet ? 'bg-amber-500' : 'bg-neutral-700'}`}></div>
                            <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${formState.generate_as_sheet ? 'translate-x-4' : ''}`}></div>
                        </div>
                    </label>
                    <p className="text-xs text-neutral-500 mt-1">
                        {language === 'vi' ? 'Tạo một ảnh duy nhất chứa tất cả các góc đã chọn.' : 'Generate a single image containing all selected angles.'}
                    </p>
                </div>
            )}

            <AnglePresetLibraryModal 
                isOpen={isLibraryOpen}
                onClose={() => setIsLibraryOpen(false)}
                onSelect={handleAddPresetToBatch}
                categories={customAngleCategories}
                presets={customAnglePresets}
                language={language}
            />
        </div>
    );
};