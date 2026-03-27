import React, { useState, useMemo } from 'react';
import { Language, Feature, GenerationFormState, MaskingSettings, MaskTool, SelectionRect, CustomAnglePreset, CustomAngleCategory, AngleBatchItem, ContextLockSettings, MapCoordinates, MapAnalysis, MapSelectionMode, Control, Keyframe, CostEstimationResult, ComplianceCheckResult, PointOfInterest, FloorAreas } from '../types';
import { SparklesIcon, XIcon, CommandIcon, BookOpenIcon, MapPinIcon, CameraIcon, TrashIcon, UploadIcon, ChevronDownIcon, DynamicIcon, PenToolIcon, RectangleIcon, LassoIcon, MagicWandIcon, CropIcon, RulerIcon } from './Icons';
import { AICommandBar } from './AICommandBar';
import { ReferenceImageEditor } from './ReferenceImageEditor';
import { AngleSelector3D } from './AngleSelector3D';
import { CONTROL_GROUP_LABELS, AMBIANCE_PRESETS, AMBIANCE_CATEGORIES, CONTEXT_LOCK_OPTIONS, REFERENCE_IMAGES_CONTROL, PROMPT_SUGGESTIONS } from '../constants';
import { MarkdownRenderer } from './MarkdownRenderer';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';


interface InspectorPanelProps {
  language: Language;
  feature?: Feature;
  formState: GenerationFormState;
  onFormStateChange: (field: string, value: any) => void;
  loadingAction: string | null;
  onSubmit: () => void;
  onAICommand: (command: string) => void;
  onExpandPrompt: () => void;
  onFindPOIs: () => void;
  pointsOfInterest: PointOfInterest[];
  onPointsOfInterestChange: (pois: PointOfInterest[]) => void;
  imageFiles: File[];
  onImageFilesChange: (files: File[]) => void;
  activeMaskTool: MaskTool;
  onActiveMaskToolChange: (tool: MaskTool) => void;
  maskingSettings: MaskingSettings;
  onMaskingSettingsChange: (settings: MaskingSettings) => void;
  referenceImages: File[];
  onReferenceImagesChange: (files: File[]) => void;
  compositeImage: File | null;
  onCompositeImageChange: (file: File | null) => void;
  referenceImageSelection: SelectionRect | null;
  onReferenceImageSelectionChange: (rect: SelectionRect | null) => void;
  referenceImagePrompt: string;
  onReferenceImagePromptChange: (prompt: string) => void;
  moodboardImage: File | null;
  onMoodboardImageChange: (file: File | null) => void;
  customAnglePresets: CustomAnglePreset[];
  customAngleCategories: CustomAngleCategory[];
  angleBatch: AngleBatchItem[];
  onAngleBatchChange: (batch: AngleBatchItem[]) => void;
  contextLock: ContextLockSettings;
  onContextLockChange: (settings: ContextLockSettings) => void;
  selectedAmbiance: Record<string, any>;
  onAmbianceChange: (category: string, presetId: string) => void;
  mapLocation: MapCoordinates | null;
  onMapLocationChange: (coords: MapCoordinates) => void;
  mapAnalysisResult: MapAnalysis | null;
  generatedText: MapAnalysis | null;
  costEstimationResult: CostEstimationResult | null;
  complianceCheckResult: ComplianceCheckResult | null;
  mapSelectionMode: MapSelectionMode;
  onSetMapSelectionMode: (mode: MapSelectionMode) => void;
  isApiKeySelected: boolean;
  onSelectApiKey: () => void;
  onOpenCamera: (forControl: string) => void;
  onTogglePromptLibrary: () => void;
  promptLibrary: any;
  suggestedAngles: AngleBatchItem[];
  isSuggestingAngles: boolean;
  onSuggestAngles: () => void;
  keyframes: Keyframe[];
  onKeyframesChange: (keyframes: Keyframe[]) => void;
  isMobileSheet?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
}

const AccordionItem: React.FC<{ title: string; children: React.ReactNode, defaultOpen?: boolean }> = ({ title, children, defaultOpen = true }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    return (
        <div className="border-b border-neutral-800">
            <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center p-3 text-left hover:bg-neutral-800/50">
                <span className="font-semibold text-neutral-200">{title}</span>
                <ChevronDownIcon className={`h-5 w-5 text-neutral-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && <div className="p-3 space-y-4">{children}</div>}
        </div>
    );
};

const FilePreview: React.FC<{ file: File, onRemove: () => void }> = ({ file, onRemove }) => (
    <div className="relative group w-20 h-20 bg-neutral-800 rounded-md overflow-hidden">
        <img src={URL.createObjectURL(file)} alt={file.name} className="w-full h-full object-cover" />
        <button onClick={onRemove} className="absolute top-1 right-1 bg-black/50 p-1 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity">
            <XIcon className="h-3 w-3" />
        </button>
    </div>
);

const SingleFileUpload: React.FC<{
    language: Language;
    file: File | null;
    onChange: (file: File | null) => void;
    onOpenCamera: () => void;
    controlId: string;
}> = ({ language, file, onChange, onOpenCamera, controlId }) => {
    const inputRef = React.useRef<HTMLInputElement>(null);
    return (
        <div className="w-full">
            {file ? (
                <FilePreview file={file} onRemove={() => onChange(null)} />
            ) : (
                <div className="flex gap-2">
                    <input type="file" ref={inputRef} onChange={e => onChange(e.target.files ? e.target.files[0] : null)} className="hidden" accept="image/*" />
                    <button onClick={() => inputRef.current?.click()} className="flex-1 flex items-center justify-center gap-2 p-2 bg-neutral-700/50 rounded-md hover:bg-neutral-700">
                        <UploadIcon className="h-5 w-5" />
                        <span className="text-sm">{language === 'vi' ? 'Tải lên' : 'Upload'}</span>
                    </button>
                    <button onClick={() => onOpenCamera()} className="p-2 bg-neutral-700/50 rounded-md hover:bg-neutral-700">
                        <CameraIcon className="h-5 w-5" />
                    </button>
                </div>
            )}
        </div>
    )
}

const MultiFileUpload: React.FC<{
    language: Language;
    files: File[];
    onChange: (files: File[]) => void;
    onOpenCamera: () => void;
    controlId: string;
}> = ({ language, files, onChange, onOpenCamera, controlId }) => {
    const inputRef = React.useRef<HTMLInputElement>(null);
    return (
        <div className="w-full flex flex-wrap gap-2">
            {files.map((file, i) => (
                <FilePreview key={i} file={file} onRemove={() => onChange(files.filter((_, idx) => idx !== i))} />
            ))}
            <div className="w-20 h-20 flex flex-col gap-1">
                <input type="file" ref={inputRef} onChange={e => onChange([...files, ...(e.target.files ? Array.from(e.target.files) : [])])} className="hidden" accept="image/*" multiple />
                <button onClick={() => inputRef.current?.click()} className="flex-1 flex items-center justify-center gap-2 p-2 bg-neutral-700/50 rounded-md hover:bg-neutral-700">
                    <UploadIcon className="h-5 w-5" />
                </button>
                <button onClick={() => onOpenCamera()} className="p-2 bg-neutral-700/50 rounded-md hover:bg-neutral-700">
                    <CameraIcon className="h-5 w-5" />
                </button>
            </div>
        </div>
    )
}

interface FloorAreaEditorProps {
    language: Language;
    value: FloorAreas;
    onChange: (value: FloorAreas) => void;
}

const FloorAreaEditor: React.FC<FloorAreaEditorProps> = ({ language, value, onChange }) => {
    const safeValue = value || { numFloors: 1, floorDetails: [{ area: 100 }], roofArea: 100, terraceArea: 0 };
    const { numFloors, floorDetails, roofArea, terraceArea } = safeValue;

    const handleNumFloorsChange = (newNumFloors: number) => {
        const num = Math.max(1, Math.min(50, newNumFloors));
        const currentDetails = floorDetails || [];
        const newDetails = [...currentDetails];
        
        while (newDetails.length < num) {
            newDetails.push({ area: currentDetails[currentDetails.length - 1]?.area || 100 });
        }
        while (newDetails.length > num) {
            newDetails.pop();
        }

        onChange({ ...safeValue, numFloors: num, floorDetails: newDetails });
    };

    const handleFloorAreaChange = (index: number, area: number) => {
        const newDetails = [...floorDetails];
        newDetails[index] = { area: Math.max(0, area) };
        onChange({ ...safeValue, floorDetails: newDetails });
    };

    const handleRoofAreaChange = (area: number) => {
        onChange({ ...safeValue, roofArea: Math.max(0, area) });
    };
    
    const handleTerraceAreaChange = (area: number) => {
        onChange({ ...safeValue, terraceArea: Math.max(0, area) });
    };

    return (
        <div className="space-y-4 p-3 bg-neutral-800/50 rounded-md">
            <div>
                <label className="block text-sm font-medium text-neutral-300 mb-1">{language === 'vi' ? 'Số tầng' : 'Number of Floors'}</label>
                <div className="flex items-center justify-between bg-neutral-800 border border-neutral-700 rounded-md p-1 space-x-2">
                    <button onClick={() => handleNumFloorsChange(numFloors - 1)} disabled={numFloors <= 1} className="w-8 h-8 flex items-center justify-center text-xl font-light text-neutral-300 bg-neutral-700/50 rounded hover:bg-neutral-700 disabled:opacity-50 transition-colors">&minus;</button>
                    <span className="flex-grow text-center text-lg font-semibold text-white tabular-nums">{numFloors}</span>
                    <button onClick={() => handleNumFloorsChange(numFloors + 1)} disabled={numFloors >= 50} className="w-8 h-8 flex items-center justify-center text-xl font-light text-neutral-300 bg-neutral-700/50 rounded hover:bg-neutral-700 disabled:opacity-50 transition-colors">&plus;</button>
                </div>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                {(floorDetails || []).map((detail, index) => (
                    <div key={index}>
                        <label className="block text-xs font-medium text-neutral-400 mb-1">{language === 'vi' ? `Diện tích Tầng ${index + 1} (m²)` : `Floor ${index + 1} Area (m²)`}</label>
                        <input
                            type="number"
                            value={detail.area}
                            onChange={(e) => handleFloorAreaChange(index, Number(e.target.value))}
                            className="w-full p-2 bg-neutral-700 border border-neutral-600 rounded-md text-sm"
                            min="0"
                        />
                    </div>
                ))}
            </div>
            
             <div>
                <label className="block text-xs font-medium text-neutral-400 mb-1">{language === 'vi' ? 'Diện tích Mái (m²)' : `Roof Area (m²)`}</label>
                <input
                    type="number"
                    value={roofArea}
                    onChange={(e) => handleRoofAreaChange(Number(e.target.value))}
                    className="w-full p-2 bg-neutral-700 border border-neutral-600 rounded-md text-sm"
                    min="0"
                />
            </div>

             <div>
                <label className="block text-xs font-medium text-neutral-400 mb-1">{language === 'vi' ? 'Diện tích Sân thượng (m²)' : `Rooftop Terrace Area (m²)`}</label>
                <input
                    type="number"
                    value={terraceArea}
                    onChange={(e) => handleTerraceAreaChange(Number(e.target.value))}
                    className="w-full p-2 bg-neutral-700 border border-neutral-600 rounded-md text-sm"
                    min="0"
                />
            </div>
        </div>
    );
};


export const InspectorPanel: React.FC<InspectorPanelProps> = (props) => {
    const { language, feature, formState, onFormStateChange, loadingAction, onSubmit, onAICommand, onExpandPrompt, onFindPOIs,
            onSetMapSelectionMode, isApiKeySelected, onSelectApiKey, onOpenCamera, onTogglePromptLibrary, contextLock, onContextLockChange,
            angleBatch, onAngleBatchChange, customAnglePresets, customAngleCategories, suggestedAngles, isSuggestingAngles, onSuggestAngles,
            isMobileSheet, isOpen, onClose, mapAnalysisResult, generatedText, costEstimationResult, complianceCheckResult, pointsOfInterest, onPointsOfInterestChange, selectedAmbiance, onAmbianceChange } = props;

    const groupedControls: Record<string, Control[]> = useMemo(() => {
        const groups: Record<string, Control[]> = {};
        for(const groupKey in CONTROL_GROUP_LABELS) {
            groups[groupKey] = [];
        }
        if (!feature) {
            return groups;
        }

        // Dynamically add a control for source images if the feature supports uploads.
        if (feature.upload_type === 'single' || feature.upload_type === 'multiple') {
            const sourceImageControl: Control = {
                id: 'source-images', // A virtual ID for our new control
                type: 'source-image-upload', // A new type to handle in renderControl
                label_en: 'Source Image(s)',
                label_vi: 'Ảnh nguồn',
                defaultValue: [],
                group: 'concept' 
            };
            // Add it to the concept group
            if (!groups['concept']) groups['concept'] = [];
            groups['concept'].unshift(sourceImageControl);
        }
        
        if (!feature.controls) {
            return groups;
        }
        feature.controls.forEach(control => {
            const group = control.group || 'concept';
            if (!groups[group]) groups[group] = [];
            groups[group].push(control);
        });
        return groups;
    }, [feature]);

    const featureSuggestions = useMemo(() => {
        if (!feature) return [];
        const suggestionsByFeature = PROMPT_SUGGESTIONS as { [key: string]: any };
        return suggestionsByFeature.by_feature[feature.id]?.[language] || [];
    }, [feature, language]);
    
    const renderControl = (control: Control) => {
        const value = formState[control.id];
        switch (control.type) {
            case 'source-image-upload': {
                if (feature?.upload_type === 'multiple') {
                    return <MultiFileUpload language={language} files={props.imageFiles} onChange={props.onImageFilesChange} onOpenCamera={() => onOpenCamera('main')} controlId="source-images" />;
                } else { // 'single'
                    return <SingleFileUpload language={language} file={props.imageFiles[0] || null} onChange={file => props.onImageFilesChange(file ? [file] : [])} onOpenCamera={() => onOpenCamera('main')} controlId="source-images" />;
                }
            }
            case 'prompt': {
                const placeholderText = (typeof control.defaultValue === 'object' && control.defaultValue !== null) 
                    ? control.defaultValue[language] 
                    : (control.defaultValue || `${language === 'vi' ? 'Mô tả ý tưởng của bạn...' : 'Describe your vision...'}`);
                return (
                    <div className="relative">
                        <textarea value={value || ''} onChange={e => onFormStateChange(control.id, e.target.value)} placeholder={placeholderText} rows={5} className="w-full p-2 bg-neutral-800 border border-neutral-700 rounded-md focus:ring-2 focus:ring-amber-500" />
                        <button onClick={onTogglePromptLibrary} title={language === 'vi' ? 'Thư viện Prompt (P)' : 'Prompt Library (P)'} className="absolute top-2 right-2 p-1.5 bg-neutral-700/50 rounded-md text-neutral-300 hover:bg-neutral-600 hover:text-white transition-colors">
                            <BookOpenIcon className="h-5 w-5" />
                        </button>
                        <div className="mt-2 flex justify-end">
                            <button
                                onClick={onExpandPrompt}
                                disabled={!value || loadingAction === 'expand-prompt'}
                                className="flex items-center gap-2 px-3 py-1.5 bg-amber-600/20 text-amber-300 text-xs font-semibold rounded-md hover:bg-amber-600/40 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loadingAction === 'expand-prompt' ? (
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-amber-300"></div>
                                ) : (
                                    <SparklesIcon className="h-4 w-4" />
                                )}
                                <span>{language === 'vi' ? 'Mở rộng Prompt' : 'Expand Prompt'}</span>
                            </button>
                        </div>
                    </div>
                );
            }
            case 'textarea': {
                 const placeholderText = (typeof control.defaultValue === 'object' && control.defaultValue !== null) 
                    ? control.defaultValue[language] 
                    : (control.defaultValue || '');
                return <textarea value={value || ''} onChange={e => onFormStateChange(control.id, e.target.value)} placeholder={placeholderText} rows={3} className="w-full p-2 bg-neutral-800 border border-neutral-700 rounded-md focus:ring-2 focus:ring-amber-500" />;
            }
            case 'select':
                return <select value={value || control.defaultValue} onChange={e => onFormStateChange(control.id, e.target.value)} className="w-full p-2 bg-neutral-800 border border-neutral-700 rounded-md focus:ring-2 focus:ring-amber-500">
                    {control.options?.map(opt => <option key={opt.value} value={opt.value}>{opt[`label_${language}`]}</option>)}
                </select>;
            case 'slider':
                return <div className="space-y-1"><div className="flex justify-between text-xs"><label>{control[`label_${language}`]}</label><span>{value}</span></div><input type="range" min={control.min} max={control.max} step={control.step} value={value || control.defaultValue} onChange={e => onFormStateChange(control.id, Number(e.target.value))} className="w-full h-1.5 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-amber-500" /></div>;
            case 'number-stepper': {
                const currentValue = value !== undefined ? Number(value) : Number(control.defaultValue);
                const min = control.min !== undefined ? Number(control.min) : 0;
                const max = control.max !== undefined ? Number(control.max) : 100;
                const step = control.step !== undefined ? Number(control.step) : 1;

                const handleDecrement = () => {
                    onFormStateChange(control.id, Math.max(min, currentValue - step));
                };

                const handleIncrement = () => {
                    onFormStateChange(control.id, Math.min(max, currentValue + step));
                };

                return (
                    <div className="flex items-center justify-between bg-neutral-800 border border-neutral-700 rounded-md p-1 space-x-2">
                        <button
                            onClick={handleDecrement}
                            disabled={currentValue <= min}
                            className="w-10 h-10 flex items-center justify-center text-2xl font-light text-neutral-300 bg-neutral-700/50 rounded hover:bg-neutral-700 disabled:opacity-50 transition-colors"
                            aria-label={language === 'vi' ? 'Giảm' : 'Decrement'}
                        >
                            &minus;
                        </button>
                        <span className="flex-grow text-center text-xl font-semibold text-white tabular-nums">{currentValue}</span>
                        <button
                            onClick={handleIncrement}
                            disabled={currentValue >= max}
                            className="w-10 h-10 flex items-center justify-center text-2xl font-light text-neutral-300 bg-neutral-700/50 rounded hover:bg-neutral-700 disabled:opacity-50 transition-colors"
                            aria-label={language === 'vi' ? 'Tăng' : 'Increment'}
                        >
                            &plus;
                        </button>
                    </div>
                );
            }
            case 'floor-area-editor':
                return <FloorAreaEditor language={language} value={value} onChange={val => onFormStateChange(control.id, val)} />;
            case 'color':
                return (
                    <input
                        type="color"
                        value={value || control.defaultValue}
                        onChange={e => onFormStateChange(control.id, e.target.value)}
                        className="w-full h-10 p-1 bg-neutral-800 border border-neutral-700 rounded-md cursor-pointer"
                    />
                );
            case 'masking-tool': {
                const tools: { id: MaskTool; name: string; icon: React.ReactNode }[] = [
                    { id: 'brush', name: language === 'vi' ? 'Cọ' : 'Brush', icon: <PenToolIcon className="h-5 w-5" /> },
                    { id: 'rectangle', name: language === 'vi' ? 'Chữ nhật' : 'Rectangle', icon: <RectangleIcon className="h-5 w-5" /> },
                    { id: 'lasso', name: 'Lasso', icon: <LassoIcon className="h-5 w-5" /> },
                    { id: 'magic-wand', name: language === 'vi' ? 'Đũa thần' : 'Wand', icon: <MagicWandIcon className="h-5 w-5" /> },
                    { id: 'ai-select-sky', name: language === 'vi' ? 'Chọn trời' : 'AI Sky', icon: <SparklesIcon className="h-5 w-5" /> },
                    { id: 'crop', name: language === 'vi' ? 'Cắt' : 'Crop', icon: <CropIcon className="h-5 w-5" /> },
                    { id: 'measure', name: language === 'vi' ? 'Đo' : 'Measure', icon: <RulerIcon className="h-5 w-5" /> },
                ];

                return (
                    <div className="space-y-4">
                        <div className="grid grid-cols-4 gap-2">
                            {tools.map(tool => (
                                <button
                                    key={tool.id}
                                    onClick={() => props.onActiveMaskToolChange(tool.id)}
                                    title={tool.name}
                                    className={`flex flex-col items-center justify-center p-2 text-xs rounded-md aspect-square transition-colors ${props.activeMaskTool === tool.id ? 'bg-amber-500 text-black font-semibold' : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300'}`}
                                >
                                    {tool.icon}
                                    <span className="mt-1">{tool.name}</span>
                                </button>
                            ))}
                        </div>
                        {props.activeMaskTool === 'magic-wand' && (
                            <div className="space-y-1 pt-2">
                                <div className="flex justify-between text-xs">
                                    <label htmlFor="magic-wand-tolerance" className="text-neutral-300">{language === 'vi' ? 'Độ nhạy' : 'Tolerance'}</label>
                                    <span>{props.maskingSettings.magicWandTolerance || 20}</span>
                                </div>
                                <input
                                    id="magic-wand-tolerance"
                                    type="range"
                                    min="1" max="100" step="1"
                                    value={props.maskingSettings.magicWandTolerance || 20}
                                    onChange={(e) => props.onMaskingSettingsChange({ ...props.maskingSettings, magicWandTolerance: Number(e.target.value) })}
                                    className="w-full h-1.5 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                                />
                            </div>
                        )}
                    </div>
                );
            }
            case 'single-image-upload':
                 return <SingleFileUpload language={language} file={value} onChange={file => onFormStateChange(control.id, file)} onOpenCamera={() => onOpenCamera(control.id)} controlId={control.id} />;
            case 'moodboard-reference':
                return <SingleFileUpload language={language} file={props.moodboardImage} onChange={props.onMoodboardImageChange} onOpenCamera={() => onOpenCamera(control.id)} controlId={control.id} />;
            case 'photo-tour-upload':
            case 'floor-plan-uploads':
            case 'multi-image-upload': {
                if (control.id === 'reference-images') {
                    return <MultiFileUpload language={language} files={props.referenceImages} onChange={props.onReferenceImagesChange} onOpenCamera={() => onOpenCamera(control.id)} controlId={control.id} />;
                }
                const files = Array.isArray(value) ? value.filter((f): f is File => f instanceof File) : [];
                return <MultiFileUpload language={language} files={files} onChange={files => onFormStateChange(control.id, files)} onOpenCamera={() => onOpenCamera(control.id)} controlId={control.id} />;
            }
            case 'image-composite-tool':
                return (
                    <ReferenceImageEditor
                        language={language}
                        referenceImage={props.compositeImage}
                        onReferenceImageChange={props.onCompositeImageChange}
                        selection={props.referenceImageSelection}
                        onSelectionChange={props.onReferenceImageSelectionChange}
                        prompt={props.referenceImagePrompt}
                        onReferenceImagePromptChange={props.onReferenceImagePromptChange}
                        onOpenCamera={() => onOpenCamera(control.id)}
                    />
                );
            case 'context-lock':
                return (
                    <div className="grid grid-cols-2 gap-2">
                        {CONTEXT_LOCK_OPTIONS.map(opt => (
                            <button
                                key={opt.id}
                                onClick={() => onContextLockChange({ ...contextLock, [opt.id]: !contextLock[opt.id as keyof ContextLockSettings] })}
                                className={`flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors ${contextLock[opt.id as keyof ContextLockSettings] ? 'bg-amber-500 text-black font-semibold' : 'bg-neutral-800 hover:bg-neutral-700'}`}
                            >
                                <DynamicIcon name={opt.icon} className="h-4 w-4" />
                                <span>{opt[`label_${language}`]}</span>
                            </button>
                        ))}
                    </div>
                );
            case 'architectural-lock': {
                const lockOptions = control.lockOptions || [];
                const currentLocks = value || {};
                 return (
                    <div className="grid grid-cols-2 gap-2">
                        {lockOptions.map(opt => (
                            <button
                                key={opt.id}
                                onClick={() => onFormStateChange(control.id, { ...currentLocks, [opt.id]: !currentLocks[opt.id] })}
                                className={`flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors ${currentLocks[opt.id] ? 'bg-amber-500 text-black font-semibold' : 'bg-neutral-800 hover:bg-neutral-700'}`}
                            >
                                <DynamicIcon name={opt.icon} className="h-4 w-4" />
                                <span>{opt[`label_${language}`]}</span>
                            </button>
                        ))}
                    </div>
                );
            }
            case 'visual-angle-selector':
                return (
                    <AngleSelector3D
                        language={language}
                        angleBatch={angleBatch}
                        onAngleBatchChange={onAngleBatchChange}
                        customAnglePresets={props.customAnglePresets}
                        customAngleCategories={props.customAngleCategories}
                        formState={formState}
                        onFormStateChange={onFormStateChange}
                        suggestedAngles={suggestedAngles}
                        isSuggestingAngles={isSuggestingAngles}
                        onSuggestAngles={onSuggestAngles}
                    />
                );
            case 'keyframe-editor':
                return (
                    <div className="space-y-2">
                        {props.keyframes.map((kf, index) => (
                            <div key={kf.id} className="p-2 bg-neutral-800 rounded-md">
                                <div className="flex justify-between items-center">
                                    <span className="font-semibold text-sm">Keyframe {index + 1}</span>
                                    <button onClick={() => props.onKeyframesChange(props.keyframes.filter(k => k.id !== kf.id))} className="text-red-400 hover:text-red-300"><TrashIcon className="h-4 w-4" /></button>
                                </div>
                                <input
                                    type="text"
                                    value={kf.prompt}
                                    onChange={e => {
                                        const newKeyframes = [...props.keyframes];
                                        newKeyframes[index].prompt = e.target.value;
                                        props.onKeyframesChange(newKeyframes);
                                    }}
                                    placeholder={`Prompt for keyframe ${index + 1}`}
                                    className="w-full mt-2 p-1 bg-neutral-700 border border-neutral-600 rounded-md text-xs"
                                />
                            </div>
                        ))}
                        <button
                            onClick={() => props.onKeyframesChange([...props.keyframes, { id: `kf-${Date.now()}`, name: `Keyframe ${props.keyframes.length + 1}`, prompt: '', transitionTime: 3 }])}
                            className="w-full py-1.5 text-xs bg-neutral-700 rounded-md hover:bg-neutral-600"
                        >
                            {language === 'vi' ? 'Thêm Keyframe' : 'Add Keyframe'}
                        </button>
                    </div>
                );
            default:
                return null;
        }
    };
    
    const panelContent = (
        <>
            {Object.entries(groupedControls).map(([groupKey, controls]) => {
                if (controls.length === 0) return null;
                const groupLabel = CONTROL_GROUP_LABELS[groupKey]?.[language] || groupKey;
                return (
                    <AccordionItem key={groupKey} title={groupLabel}>
                        {controls.map(control => (
                            <div key={control.id} className="space-y-2">
                                {(control.type !== 'slider' && control.type !== 'number-stepper' && control.type !== 'source-image-upload' && control.type !== 'masking-tool' && control.type !== 'floor-area-editor' && control.type !== 'visual-angle-selector' && control.type !== 'context-lock' && control.type !== 'architectural-lock') && <label className="block text-sm font-medium text-neutral-300">{control[`label_${language}`]}</label>}
                                {renderControl(control)}
                            </div>
                        ))}
                    </AccordionItem>
                );
            })}
            
             <AccordionItem title={CONTROL_GROUP_LABELS['ambiance'][language]} defaultOpen={false}>
                <div className="space-y-3">
                    {AMBIANCE_CATEGORIES.map(category => {
                        const presetsForCategory = AMBIANCE_PRESETS.filter(p => p.category === category.id);
                        if (presetsForCategory.length === 0) return null;
                        return (
                            <div key={category.id}>
                                <h5 className="text-sm font-semibold text-neutral-300 mb-2">{category[`name_${language}`]}</h5>
                                <div className="flex flex-wrap gap-2">
                                    {presetsForCategory.map(preset => {
                                        const isSelected = Array.isArray(selectedAmbiance[category.id]) 
                                            ? selectedAmbiance[category.id].includes(preset.id)
                                            : selectedAmbiance[category.id] === preset.id;
                                        return (
                                            <button
                                                key={preset.id}
                                                onClick={() => onAmbianceChange(category.id, preset.id)}
                                                className={`px-2.5 py-1 text-xs rounded-full transition-colors ${
                                                    isSelected 
                                                        ? 'bg-amber-500 text-black font-semibold' 
                                                        : 'bg-neutral-700/50 text-neutral-300 hover:bg-neutral-700'
                                                }`}
                                                title={preset[`prompt_${language}`]}
                                            >
                                                {preset[`name_${language}`]}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </AccordionItem>

            {feature?.id === 'site-analysis' && (
                <AccordionItem title={language === 'vi' ? 'Hành động' : 'Actions'}>
                    <div className="space-y-2">
                        <button
                            onClick={onFindPOIs}
                            disabled={loadingAction === 'find-pois'}
                            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-neutral-700/50 rounded-md hover:bg-neutral-700 text-sm font-semibold disabled:opacity-50"
                        >
                            {loadingAction === 'find-pois' ? (
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                            ) : (
                                <MapPinIcon className="h-5 w-5" />
                            )}
                            <span>{language === 'vi' ? 'Tìm điểm quan tâm' : 'Find Points of Interest'}</span>
                        </button>
                        {pointsOfInterest && pointsOfInterest.length > 0 && (
                            <button
                                onClick={() => onPointsOfInterestChange([])}
                                className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-red-900/40 text-red-300 rounded-md hover:bg-red-900/60 text-sm"
                            >
                                <TrashIcon className="h-5 w-5" />
                                <span>{language === 'vi' ? `Xóa ${pointsOfInterest.length} điểm` : `Clear ${pointsOfInterest.length} POIs`}</span>
                            </button>
                        )}
                    </div>
                </AccordionItem>
            )}

            {mapAnalysisResult && (
                <AccordionItem title={language === 'vi' ? 'Kết quả Phân tích' : 'Analysis Result'}>
                    <MarkdownRenderer content={mapAnalysisResult.analysisText} />
                    {mapAnalysisResult.sources && mapAnalysisResult.sources.length > 0 && (
                        <div className="mt-4">
                            <h4 className="text-xs font-bold uppercase text-neutral-500 mb-2">{language === 'vi' ? 'Nguồn' : 'Sources'}</h4>
                            <ul className="space-y-1">
                                {mapAnalysisResult.sources.map((source, i) => (
                                    <li key={i}>
                                        <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-xs text-amber-400 hover:underline truncate block">{source.title}</a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </AccordionItem>
            )}

            {generatedText && !costEstimationResult && (
                <AccordionItem title={language === 'vi' ? 'Kết quả AI' : 'AI Result'}>
                    <MarkdownRenderer content={generatedText.analysisText} />
                     {generatedText.sources && generatedText.sources.length > 0 && (
                        <div className="mt-4">
                            <h4 className="text-xs font-bold uppercase text-neutral-500 mb-2">{language === 'vi' ? 'Nguồn' : 'Sources'}</h4>
                            <ul className="space-y-1">
                                {generatedText.sources.map((source, i) => (
                                    <li key={i}>
                                        <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-xs text-amber-400 hover:underline truncate block">{source.title}</a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </AccordionItem>
            )}

            {costEstimationResult && (
                <AccordionItem title={language === 'vi' ? 'Báo cáo Dự toán' : 'Cost Estimation Report'}>
                    <div className="space-y-4">
                        <div className="p-4 bg-neutral-800/50 rounded-lg text-center">
                            <p className="text-sm text-neutral-400">{language === 'vi' ? 'Tổng chi phí ước tính' : 'Total Estimated Cost'}</p>
                            <p className="text-3xl font-bold text-amber-400">
                                {new Intl.NumberFormat(language === 'vi' ? 'vi-VN' : 'en-US').format(costEstimationResult.summary.totalCost)} {costEstimationResult.summary.currency}
                            </p>
                        </div>
                        <div>
                            <h4 className="text-sm font-semibold mb-2">{language === 'vi' ? 'Phân bổ Chi phí' : 'Cost Distribution'}</h4>
                            <div className="h-48 w-full">
                                <ResponsiveContainer>
                                    <PieChart>
                                        <Pie data={costEstimationResult.costDistribution} dataKey="value" nameKey={language === 'vi' ? 'category_vi' : 'name'} cx="50%" cy="50%" outerRadius={60} fill="#8884d8" labelLine={false} label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                                            const RADIAN = Math.PI / 180;
                                            const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                                            const x = cx + radius * Math.cos(-midAngle * RADIAN);
                                            const y = cy + radius * Math.sin(-midAngle * RADIAN);
                                            return <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={10}>
                                                {`${(percent * 100).toFixed(0)}%`}
                                            </text>
                                        }}>
                                            {costEstimationResult.costDistribution.map((entry, index) => <Cell key={`cell-${index}`} fill={['#f59e0b', '#fcd34d', '#a3e635', '#60a5fa', '#a78bfa', '#f472b6'][index % 6]} />)}
                                        </Pie>
                                        <Tooltip contentStyle={{ backgroundColor: '#171717', border: '1px solid #404040' }}/>
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </AccordionItem>
            )}
        </>
    );

    const submitButton = (
        <div className="p-4 border-t border-neutral-800 mt-auto">
            {['text-to-video', 'image-to-video'].includes(feature?.id || '') && !isApiKeySelected && (
                <button
                    onClick={onSelectApiKey}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white font-bold rounded-md hover:bg-blue-700 transition-colors mb-2"
                >
                    {language === 'vi' ? 'Chọn API Key để tạo Video' : 'Select API Key for Video'}
                </button>
            )}
            <button
                onClick={onSubmit}
                disabled={!!loadingAction}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-amber-500 text-black font-bold rounded-md hover:bg-amber-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
                {loadingAction ? (
                     <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-black"></div>
                ) : (
                    <>
                        <SparklesIcon className="h-6 w-6" />
                        <span>{language === 'vi' ? `Tạo (${angleBatch.length > 0 ? angleBatch.length : 1})` : `Generate (${angleBatch.length > 0 ? angleBatch.length : 1})`}</span>
                    </>
                )}
            </button>
        </div>
    );

    if (isMobileSheet) {
        if (!isOpen) return null;
        return (
            <div className="fixed inset-0 bg-black/60 z-40 animate-fade-in md:hidden" onClick={onClose}>
                <div 
                    className="absolute bottom-0 left-0 right-0 bg-neutral-900 rounded-t-2xl p-4 flex flex-col animate-slide-in-up"
                    style={{ maxHeight: '80vh', paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))' }} 
                    onClick={e => e.stopPropagation()}
                >
                    <div className="flex-shrink-0 flex items-center justify-between pb-4">
                        <h3 className="text-lg font-bold text-white">{feature?.[`name_${language}`] || 'Controls'}</h3>
                        <button onClick={onClose} className="p-2 -mr-2"><XIcon className="h-6 w-6"/></button>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {panelContent}
                    </div>
                    <div className="pt-4 mt-auto border-t border-neutral-800">
                        <button
                            onClick={() => {
                                onSubmit();
                                if(onClose) onClose();
                            }}
                            disabled={!!loadingAction}
                            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-amber-500 text-black font-bold rounded-md hover:bg-amber-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loadingAction ? (
                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-black"></div>
                            ) : (
                                <>
                                    <SparklesIcon className="h-6 w-6" />
                                    <span>{language === 'vi' ? `Tạo (${angleBatch.length > 0 ? angleBatch.length : 1})` : `Generate (${angleBatch.length > 0 ? angleBatch.length : 1})`}</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        );
    }
    
    return (
        <aside className="w-[380px] flex-shrink-0 bg-neutral-900 border-l border-neutral-800 flex flex-col">
            <div className="flex-1 overflow-y-auto">
                {panelContent}
            </div>
            {submitButton}
            {feature?.controls.some(c => c.type === 'prompt') && (
                <AICommandBar language={language} onCommand={onAICommand} isLoading={loadingAction === 'ai-command'} />
            )}
        </aside>
    );
};
