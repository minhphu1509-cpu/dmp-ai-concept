


import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ToolsNavbar } from './components/ToolsNavbar';
import { MainPanel } from './components/MainPanel';
import { InspectorPanel } from './components/InspectorPanel';
import { AdminDashboard } from './components/AdminDashboard';
import { GalleryView } from './components/GalleryView';
import { GalleryDetailView } from './components/GalleryDetailView';
import { CustomAnglesView } from './components/CustomAnglesView';
import { UserGuideModal } from './components/UserGuideModal';
import { LegalModal } from './components/LegalModal';
import { AboutModal } from './components/AboutModal';
import { BottomNavbar as MobileActionbar } from './components/BottomNavbar';
import { SplashScreen } from './components/SplashScreen';
import { CameraCapture } from './components/CameraCapture';
import { PromptSuggestionsModal } from './components/PromptSuggestionsModal';
import { MainMenuDrawer } from './components/ControlPanel';
import { ImageAnalysisModal } from './components/ImageAnalysisModal';
import { AIAgentSidePanel } from './components/AIAgentSidePanel';
import { HistoryPanel } from './components/HistoryPanel';
import { QuickSearchModal } from './components/QuickSearchModal';
import { ContinueWithModal } from './components/ContinueWithModal';
// FIX: Corrected imports from './types' which was missing exports for these types.
// FIX: Replaced AgentMessage with CopilotMessage to match component props and fix import error.
import { Language, AppView, Feature, MaskingSettings, MaskTool, SelectionRect, GalleryItem, CustomAnglePreset, GenerationFormState, HistoryState, MapCoordinates, MapSelectionMode, PointOfInterest, AngleBatchItem, ContextLockSettings, MapAnalysis, Keyframe, CopilotMessage, ScaleReference, CostEstimationResult, ComplianceCheckResult, CopilotAction } from './types';
import { APP_NAME, FEATURES, INITIAL_CUSTOM_ANGLE_PRESETS, CUSTOM_ANGLE_CATEGORIES, INITIAL_GALLERY_ITEMS, AMBIANCE_PRESETS, PROMPT_SUGGESTIONS, featureCategories } from './constants';
import { geminiService } from './services/geminiService';
// FIX: Corrected imports from './components/Icons' which was incomplete.
import { XIcon, FeatureIcon, MagnifyingGlassIcon, ContinueWithIcon, ClockIcon } from './components/Icons';
import { LiveServerMessage } from '@google/genai';

declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

const SESSION_KEY = 'aiConceptStudioSession_v1.0.8'; // Upgraded to IndexedDB
const PROMPT_LIBRARY_KEY = 'promptLibraryCache_v1';
const MAX_RECENT_FEATURES_TO_SAVE = 5;

// --- IndexedDB Helper Functions ---
const DB_NAME = 'AIConceptStudioDB';
const DB_VERSION = 1;
const STORE_NAME = 'sessions';

let dbPromise: Promise<IDBDatabase> | null = null;

const getDb = (): Promise<IDBDatabase> => {
    if (dbPromise) {
        return dbPromise;
    }
    dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME);
            }
        };
    });
    return dbPromise;
};

// FIX: Changed to a function declaration to avoid TSX parsing ambiguity with generics which was causing multiple errors on this line.
async function idbGet<T>(key: IDBValidKey): Promise<T | undefined> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get(key);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
    });
}

// FIX: Removed <void> generic from Promise constructor to fix "Untyped function calls may not accept type arguments" error. The return type is still correctly inferred as Promise<void>. Also converted to a function declaration for consistency.
async function idbSet(key: IDBValidKey, value: any): Promise<void> {
    const db = await getDb();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.put(value, key);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve();
    });
}


// Helper utilities for session persistence
const fileToDataURL = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
});

function useDebouncedEffect(callback: () => void, delay: number, deps: React.DependencyList) {
  useEffect(() => {
    const handler = setTimeout(() => {
      callback();
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, delay]);
}


const dataUrlToBlob = async (dataUrl: string): Promise<Blob> => {
    const res = await fetch(dataUrl);
    return await res.blob();
};

const dataURLtoFile = (dataurl: string, filename: string): File => {
    if (!dataurl || !filename) return new File([], 'empty.txt', {type: 'text/plain'});
    const arr = dataurl.split(',');
    if (arr.length < 2) return new File([], 'empty.txt', {type: 'text/plain'});
    const mimeMatch = arr[0].match(/:(.*?);/);
    if (!mimeMatch) {
        throw new Error('Invalid data URL');
    }
    const mime = mimeMatch[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while(n--){
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, {type:mime});
}

// --- Live Agent Audio Helpers ---
function encode(bytes: Uint8Array) {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

function createBlob(data: Float32Array): { data: string, mimeType: string } {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
        int16[i] = data[i] * 32768;
    }
    return {
        data: encode(new Uint8Array(int16.buffer)),
        mimeType: 'audio/pcm;rate=16000',
    };
}

function decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}

async function decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
        const channelData = buffer.getChannelData(channel);
        for (let i = 0; i < frameCount; i++) {
            channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
        }
    }
    return buffer;
}


const App: React.FC = () => {
    // Global state
    const [language, setLanguage] = useState<Language>('vi');
    const [activeView, setActiveView] = useState<AppView>({ type: 'feature', id: 'concept-art' });
    const [activeDetailItem, setActiveDetailItem] = useState<GalleryItem | null>(null);
    const [isApiKeySelected, setIsApiKeySelected] = useState(false);
    const [isUserGuideOpen, setIsUserGuideOpen] = useState(false);
    const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);
    const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
    const [isAppStarted, setIsAppStarted] = useState(false);
    const [isPromptLibraryOpen, setIsPromptLibraryOpen] = useState(false);
    const [isCameraOpen, setIsCameraOpen] = useState<{ forControl: string | null }>({ forControl: null });
    const [isInspectorPanelOpen, setIsInspectorPanelOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const [isMainMenuOpen, setIsMainMenuOpen] = useState(false);
    const [isHydrated, setIsHydrated] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<{ imageSrc: string; prompt: string; analysis: string; } | null>(null);
    const [isAnalysisLoading, setIsAnalysisLoading] = useState(false);
    const [isCleaning, setIsCleaning] = useState(false);
    const [isQuickSearchOpen, setIsQuickSearchOpen] = useState(false);
    
    // State for feature states and usage tracking for persistence
    const [featureStates, setFeatureStates] = useState<Record<string, Partial<HistoryState>>>({});
    const [featureUsageQueue, setFeatureUsageQueue] = useState<string[]>([]);
    const [promptLibrary, setPromptLibrary] = useState<Record<string, any>>({});

    // "Continue With" Modal State
    const [continueWithData, setContinueWithData] = useState<{ imageSrc: string; prompt: string } | null>(null);
    const [transferConfirm, setTransferConfirm] = useState<{ targetFeatureId: string; imageSrc: string; prompt: string } | null>(null);

    // AI Agent State (Real-time)
    const [agentMessages, setAgentMessages] = useState<CopilotMessage[]>([
        { id: 'init', role: 'system', type: 'message', content: 'Welcome! I am your AI Copilot. Describe what you want to do, and I can help you control the app.', timestamp: Date.now() }
    ]);
    const [isAgentOpen, setIsAgentOpen] = useState(false);
    const [isAgentLoading, setIsAgentLoading] = useState(false);
    const [isAgentListening, setIsAgentListening] = useState(false);
    const [currentTurn, setCurrentTurn] = useState<{ userInput: string; agentOutput: string } | null>(null);
    const liveSessionPromise = useRef<Promise<any> | null>(null);

    const inputAudioContext = useRef<AudioContext | null>(null);
    const outputAudioContext = useRef<AudioContext | null>(null);
    const audioStream = useRef<MediaStream | null>(null);
    const scriptProcessor = useRef<ScriptProcessorNode | null>(null);
    const audioSources = useRef(new Set<AudioBufferSourceNode>());
    const nextAudioStartTime = useRef(0);

    // History Panel State
    const [history, setHistory] = useState<HistoryState[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setIsQuickSearchOpen(p => !p);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);


    // Feature-specific state (now represents the "active" feature's state)
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [croppedImageFile, setCroppedImageFile] = useState<File | null>(null);
    const [moodboardImage, setMoodboardImage] = useState<File | null>(null);
    const [maskDataUrl, setMaskDataUrl] = useState<string | null>(null);
    const [generatedImages, setGeneratedImages] = useState<string[] | null>(null);
    const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
    const [generatedText, setGeneratedText] = useState<MapAnalysis | null>(null);
    const [costEstimationResult, setCostEstimationResult] = useState<CostEstimationResult | null>(null);
    const [complianceCheckResult, setComplianceCheckResult] = useState<ComplianceCheckResult | null>(null);
    const [loadingAction, setLoadingAction] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [generationProgress, setGenerationProgress] = useState<string | null>(null);
    const [mapLocation, setMapLocation] = useState<MapCoordinates | null>({ lat: 21.028511, lng: 105.804817 });
    const [mapAnalysisResult, setMapAnalysisResult] = useState<MapAnalysis | null>(null);
    const [mapSelectionMode, setMapSelectionMode] = useState<MapSelectionMode>('inactive');
    const [pointsOfInterest, setPointsOfInterest] = useState<PointOfInterest[]>([]);
    const [mapSelectionDataUrl, setMapSelectionDataUrl] = useState<string | null>(null);
    const [formState, setFormState] = useState<GenerationFormState>({prompt: ''});
    const [maskingSettings, setMaskingSettings] = useState<MaskingSettings>({ brushSize: 30, feathering: 5, maskOpacity: 50, magicWandTolerance: 20 });
    const [activeMaskTool, setActiveMaskTool] = useState<MaskTool>('brush');
    const [referenceImages, setReferenceImages] = useState<File[]>([]);
    const [compositeImage, setCompositeImage] = useState<File | null>(null);
    const [referenceImageSelection, setReferenceImageSelection] = useState<SelectionRect | null>(null);
    const [referenceImagePrompt, setReferenceImagePrompt] = useState('');
    const [selectedAmbiance, setSelectedAmbiance] = useState<Record<string, string | string[]>>({});
    const [angleBatch, setAngleBatch] = useState<AngleBatchItem[]>([]);
    const [contextLock, setContextLock] = useState<ContextLockSettings>({ subject: true, background: false, lighting: false, style: true, composition: false });
    const [suggestedAngles, setSuggestedAngles] = useState<AngleBatchItem[]>([]);
    const [isSuggestingAngles, setIsSuggestingAngles] = useState(false);
    const [keyframes, setKeyframes] = useState<Keyframe[]>([]);
    const [scaleReference, setScaleReference] = useState<ScaleReference | null>(null);
    
    // Gallery state
    const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(INITIAL_GALLERY_ITEMS);

    // Custom Angles state
    const [customAnglePresets, setCustomAnglePresets] = useState<CustomAnglePreset[]>(INITIAL_CUSTOM_ANGLE_PRESETS);
    
    const activeFeature = useMemo<Feature | undefined>(() => {
        return activeView.type === 'feature' ? FEATURES.find(f => f.id === activeView.id) : undefined;
    }, [activeView]);

    const featureSuggestions = useMemo(() => {
        if (!activeFeature) return [];
        const suggestionsByFeature = PROMPT_SUGGESTIONS as { [key: string]: any };
        return suggestionsByFeature.by_feature[activeFeature.id]?.[language] || [];
    }, [activeFeature, language]);

    const getInitialStateForFeature = useCallback((feature: Feature | undefined): Partial<HistoryState> => {
        const initialFormState: GenerationFormState = {prompt: ''};
        feature?.controls?.forEach(control => {
            // For prompts, we want to use the defaultValue as a placeholder, not a pre-filled value.
            if (control.type === 'prompt') {
                initialFormState[control.id] = '';
            } else {
                initialFormState[control.id] = control.defaultValue;
            }
        });
        
        return {
            formState: initialFormState,
            imageFiles: [],
            croppedImageFile: null,
            moodboardImage: null,
            maskDataUrl: null,
            generatedImages: null,
            generatedVideoUrl: null,
            generatedText: null,
            costEstimationResult: null,
            complianceCheckResult: null,
            error: null,
            loadingAction: null,
            referenceImages: [],
            compositeImage: null,
            referenceImageSelection: null,
            referenceImagePrompt: '',
            selectedAmbiance: {},
            mapAnalysisResult: null,
            mapSelectionMode: 'inactive' as MapSelectionMode,
            pointsOfInterest: [],
            angleBatch: [],
            contextLock: { subject: true, background: false, lighting: false, style: true, composition: false },
            keyframes: [],
            scaleReference: null,
            maskingSettings: { brushSize: 30, feathering: 5, maskOpacity: 50, magicWandTolerance: 20 },
        };
    }, []);

    const saveCurrentFeatureState = useCallback(() => {
        if (activeView.type === 'feature' && activeView.id) {
            const currentFeatureId = activeView.id;
            const currentStateSnapshot: Partial<HistoryState> = {
                formState, imageFiles, croppedImageFile, moodboardImage, maskDataUrl,
                generatedImages, generatedVideoUrl, generatedText, costEstimationResult, complianceCheckResult, error, loadingAction, referenceImages,
                compositeImage, referenceImageSelection, referenceImagePrompt,
                selectedAmbiance, mapAnalysisResult, mapSelectionMode, pointsOfInterest,
                angleBatch, contextLock, featureId: currentFeatureId, mapLocation, maskingSettings, activeMaskTool,
                keyframes, scaleReference,
            };
            setFeatureStates(prev => ({
                ...prev,
                [currentFeatureId]: currentStateSnapshot
            }));
        }
    }, [
        activeView, formState, imageFiles, croppedImageFile, moodboardImage, maskDataUrl, generatedImages,
        generatedVideoUrl, generatedText, costEstimationResult, complianceCheckResult, error, loadingAction, referenceImages, compositeImage, referenceImageSelection,
        referenceImagePrompt, selectedAmbiance, mapAnalysisResult, mapSelectionMode, pointsOfInterest,
        angleBatch, contextLock, mapLocation, maskingSettings, activeMaskTool, keyframes, scaleReference,
    ]);
    
    // HYDRATION EFFECT (from IndexedDB)
    useEffect(() => {
        const loadAndHydrateState = async () => {
            try {
                // Clean up old localStorage data if it exists
                localStorage.removeItem('aiConceptStudioSession_v1.0.7');

                const savedState = await idbGet<any>(SESSION_KEY);
                
                // --- Load prompt library ---
                try {
                    const cachedLibrary = await idbGet<any>(PROMPT_LIBRARY_KEY);
                    if (cachedLibrary) {
                        setPromptLibrary(cachedLibrary);
                    } else {
                        const response = await fetch('/prompt-library.json');
                        if (!response.ok) throw new Error('Failed to fetch prompt library');
                        const libraryData = await response.json();
                        setPromptLibrary(libraryData);
                        await idbSet(PROMPT_LIBRARY_KEY, libraryData);
                    }
                } catch (err) {
                    console.error("Failed to load prompt library:", err);
                    setPromptLibrary({}); 
                }

                if (!savedState) return;
    
                setLanguage(savedState.language || 'en');
                const savedActiveView = savedState.activeView || { type: 'feature', id: 'style-transfer' };
                setActiveView(savedActiveView);
    
                setGalleryItems(savedState.galleryItems || INITIAL_GALLERY_ITEMS);
                setCustomAnglePresets(savedState.customAnglePresets || INITIAL_CUSTOM_ANGLE_PRESETS);
                setFeatureUsageQueue(savedState.featureUsageQueue || []);
                
                const savedFeatureStatesData = savedState.featureStatesData || {};
                const hydratedFeatureStates: Record<string, Partial<HistoryState>> = {};

                for (const featureId in savedFeatureStatesData) {
                    const stateData = savedFeatureStatesData[featureId];
                    
                    // Hydrate File objects inside formState
                    const hydratedFormState = { ...stateData.formState };
                    if(hydratedFormState) {
                        for (const key in hydratedFormState) {
                            const value = hydratedFormState[key];
                            // Check if it's a single serialized file object
                            if (value && typeof value === 'object' && !Array.isArray(value) && value.dataUrl && value.name) {
                                hydratedFormState[key] = dataURLtoFile(value.dataUrl, value.name);
                            } 
                            // Check if it's an array of serialized file objects
                            else if (Array.isArray(value) && value.length > 0 && value[0] && value[0].dataUrl && value[0].name) {
                                hydratedFormState[key] = value.map((f: any) => dataURLtoFile(f.dataUrl, f.name));
                            }
                        }
                    }

                    hydratedFeatureStates[featureId] = {
                        ...stateData,
                        formState: hydratedFormState, // Use the hydrated formState
                        imageFiles: (stateData.imageFilesData || []).map((f: any) => dataURLtoFile(f.dataUrl, f.name)),
                        croppedImageFile: stateData.croppedImageFileData ? dataURLtoFile(stateData.croppedImageFileData.dataUrl, stateData.croppedImageFileData.name) : null,
                        moodboardImage: stateData.moodboardImageData ? dataURLtoFile(stateData.moodboardImageData.dataUrl, stateData.moodboardImageData.name) : null,
                        referenceImages: (stateData.referenceImagesData || []).map((f: any) => dataURLtoFile(f.dataUrl, f.name)),
                        compositeImage: stateData.compositeImageData ? dataURLtoFile(stateData.compositeImageData.dataUrl, stateData.compositeImageData.name) : null,
                    };
                }
                setFeatureStates(hydratedFeatureStates);

                if (savedActiveView.type === 'feature' && savedActiveView.id) {
                    const activeState = hydratedFeatureStates[savedActiveView.id] || getInitialStateForFeature(FEATURES.find(f => f.id === savedActiveView.id));
                    setFormState(activeState.formState || {});
                    setImageFiles(activeState.imageFiles || []);
                    setCroppedImageFile(activeState.croppedImageFile || null);
                    setMoodboardImage(activeState.moodboardImage || null);
                    setMaskDataUrl(activeState.maskDataUrl || null);
                    setGeneratedImages(activeState.generatedImages || null);
                    setGeneratedVideoUrl(activeState.generatedVideoUrl || null);
                    setGeneratedText(activeState.generatedText || null);
                    setCostEstimationResult(activeState.costEstimationResult || null);
                    setComplianceCheckResult(activeState.complianceCheckResult || null);
                    setReferenceImages(activeState.referenceImages || []);
                    setCompositeImage(activeState.compositeImage || null);
                    setSelectedAmbiance(activeState.selectedAmbiance || {});
                    setAngleBatch(activeState.angleBatch || []);
                    setContextLock(activeState.contextLock || { subject: true, background: false, lighting: false, style: true, composition: false });
                    setMapLocation(activeState.mapLocation || { lat: 21.028511, lng: 105.804817 });
                    setMaskingSettings(activeState.maskingSettings || { brushSize: 30, feathering: 5, maskOpacity: 50, magicWandTolerance: 20 });
                    setKeyframes(activeState.keyframes || []);
                    setScaleReference(activeState.scaleReference || null);
                }
    
            } catch (err) {
                console.error("Failed to load and hydrate state from IndexedDB:", err);
            } finally {
                setIsHydrated(true);
            }
        };
        
        loadAndHydrateState();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // PERSISTENCE EFFECT (to IndexedDB)
    useDebouncedEffect(() => {
        if (!isHydrated || !isAppStarted) return;

        const performSave = async (
            queue: string[],
            statesToSave: Record<string, Partial<HistoryState>>
        ) => {
            const activeFeatureId = activeView.type === 'feature' ? activeView.id : null;
            const finalFeatureStates = { ...statesToSave };

            if (activeFeatureId) {
                const currentStateSnapshot: Partial<HistoryState> = {
                    formState, imageFiles, croppedImageFile, moodboardImage, maskDataUrl, generatedImages,
                    generatedVideoUrl, generatedText, costEstimationResult, complianceCheckResult, error: null, loadingAction: null, referenceImages, compositeImage,
                    referenceImageSelection, referenceImagePrompt, selectedAmbiance, mapAnalysisResult,
                    mapSelectionMode, pointsOfInterest, angleBatch, contextLock, featureId: activeFeatureId,
                    mapLocation, maskingSettings, activeMaskTool, keyframes, scaleReference
                };
                finalFeatureStates[activeFeatureId] = currentStateSnapshot;
            }

            const featureStatesData: Record<string, any> = {};

            // Iterate over ALL feature states to ensure nothing is ever deleted.
            for (const featureId of Object.keys(finalFeatureStates)) {
                const state = finalFeatureStates[featureId];
                if (!state) continue;
                
                // Correctly serialize all File objects to prevent cloning errors.
                // This involves converting Files to a {name, dataUrl} structure.

                // 1. Serialize top-level File/File[] properties
                const imageFilesData = await Promise.all((state.imageFiles || []).map(async (f) => ({ name: f.name, dataUrl: await fileToDataURL(f) })));
                const croppedImageFileData = state.croppedImageFile ? { name: state.croppedImageFile.name, dataUrl: await fileToDataURL(state.croppedImageFile) } : null;
                const moodboardImageData = state.moodboardImage ? { name: state.moodboardImage.name, dataUrl: await fileToDataURL(state.moodboardImage) } : null;
                const referenceImagesData = await Promise.all((state.referenceImages || []).map(async (f) => ({ name: f.name, dataUrl: await fileToDataURL(f) })));
                const compositeImageData = state.compositeImage ? { name: state.compositeImage.name, dataUrl: await fileToDataURL(state.compositeImage) } : null;
                
                // 2. Serialize File/File[] inside formState
                const serializedFormState = { ...state.formState };
                if (serializedFormState) {
                    for (const key in serializedFormState) {
                        const value = serializedFormState[key];
                        if (value instanceof File) {
                            serializedFormState[key] = { name: value.name, dataUrl: await fileToDataURL(value) };
                        } else if (Array.isArray(value) && value.length > 0 && value[0] instanceof File) {
                            serializedFormState[key] = await Promise.all(value.map(async (f) => ({ name: f.name, dataUrl: await fileToDataURL(f) })));
                        }
                    }
                }
                
                featureStatesData[featureId] = {
                    ...state,
                    formState: serializedFormState, // use serialized version
                    imageFilesData,
                    croppedImageFileData,
                    moodboardImageData,
                    referenceImagesData,
                    compositeImageData,
                    // Nullify original File properties to avoid IndexedDB clone error
                    imageFiles: undefined,
                    croppedImageFile: undefined,
                    moodboardImage: undefined,
                    referenceImages: undefined,
                    compositeImage: undefined,
                };
            }

            const stateToSave = {
                language,
                activeView,
                galleryItems,
                customAnglePresets,
                // Keep the original queue for UI purposes, without using it to prune saved data.
                featureUsageQueue: queue,
                featureStatesData, // This now contains all serialized data
            };
            
            try {
                await idbSet(SESSION_KEY, stateToSave);
            } catch (err) {
                console.error("Failed to save session to IndexedDB:", err);
            }
        };

        performSave(featureUsageQueue, featureStates);

    }, 3000, [
        language, activeView, galleryItems, customAnglePresets, featureUsageQueue, featureStates,
        formState, imageFiles, croppedImageFile, moodboardImage, maskDataUrl, generatedImages,
        generatedVideoUrl, generatedText, costEstimationResult, complianceCheckResult, referenceImages, compositeImage, referenceImageSelection,
        referenceImagePrompt, selectedAmbiance, mapAnalysisResult, mapSelectionMode, pointsOfInterest,
        angleBatch, contextLock, mapLocation, maskingSettings, activeMaskTool, isHydrated, isAppStarted,
        keyframes, scaleReference
    ]);


    // FEATURE SWITCHING LOGIC
    const handleSelectView = useCallback((view: AppView, overrideStateForLoad?: Partial<HistoryState>) => {
        saveCurrentFeatureState();
        setActiveView(view);
    
        if (view.type === 'feature') {
            const featureId = view.id;
    
            // Update usage queue
            setFeatureUsageQueue(prev => {
                const newQueue = [featureId, ...prev.filter(id => id !== featureId)];
                return newQueue.slice(0, MAX_RECENT_FEATURES_TO_SAVE);
            });
    
            // Restore state for the selected feature
            const featureToLoad = FEATURES.find(f => f.id === featureId);
            const stateToLoad = overrideStateForLoad || featureStates[featureId] || getInitialStateForFeature(featureToLoad);
    
            // Set all state slices from the saved state
            setFormState(stateToLoad.formState || getInitialStateForFeature(featureToLoad).formState || {});
            setImageFiles(stateToLoad.imageFiles || []);
            setCroppedImageFile(stateToLoad.croppedImageFile || null);
            setMoodboardImage(stateToLoad.moodboardImage || null);
            setMaskDataUrl(stateToLoad.maskDataUrl || null);
            setGeneratedImages(stateToLoad.generatedImages || null);
            setGeneratedVideoUrl(stateToLoad.generatedVideoUrl || null);
            setGeneratedText(stateToLoad.generatedText || null);
            setCostEstimationResult(stateToLoad.costEstimationResult || null);
            setComplianceCheckResult(stateToLoad.complianceCheckResult || null);
            setError(null); // Clear errors on switch
            setLoadingAction(null); // Clear loading state
            setReferenceImages(stateToLoad.referenceImages || []);
            setCompositeImage(stateToLoad.compositeImage || null);
            setReferenceImageSelection(stateToLoad.referenceImageSelection || null);
            setReferenceImagePrompt(stateToLoad.referenceImagePrompt || '');
            setSelectedAmbiance(stateToLoad.selectedAmbiance || {});
            setMapAnalysisResult(stateToLoad.mapAnalysisResult || null);
            setMapSelectionMode(stateToLoad.mapSelectionMode || 'inactive');
            setPointsOfInterest(stateToLoad.pointsOfInterest || []);
            setAngleBatch(stateToLoad.angleBatch || []);
            setContextLock(stateToLoad.contextLock || { subject: true, background: false, lighting: false, style: true, composition: false });
            setMapLocation(stateToLoad.mapLocation || { lat: 21.028511, lng: 105.804817 });
            setMaskingSettings(stateToLoad.maskingSettings || { brushSize: 30, feathering: 5, maskOpacity: 50, magicWandTolerance: 20 });
            setActiveMaskTool(stateToLoad.activeMaskTool || 'brush');
            setKeyframes(stateToLoad.keyframes || []);
            setScaleReference(stateToLoad.scaleReference || null);
        }
    }, [saveCurrentFeatureState, featureStates, getInitialStateForFeature]);

    // Update form state for a specific control
    const handleFormStateChange = (field: string, value: any) => {
        setFormState(prev => ({ ...prev, [field]: value }));
    };

    const handlePromptSelect = (selectedPrompt: string, isKeyword?: boolean) => {
        if (isKeyword) {
            // Append as a keyword, ensuring no duplicates and clean comma separation
            const currentPrompt = formState.prompt || '';
            const keywordTrimmed = selectedPrompt.trim();
            const regex = new RegExp(`\\b${keywordTrimmed.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
    
            if (regex.test(currentPrompt)) {
                return;
            }
            
            const newPrompt = currentPrompt 
                ? `${currentPrompt.trim().replace(/,$/, '')}, ${keywordTrimmed}` 
                : keywordTrimmed;
            handleFormStateChange('prompt', newPrompt);
        } else {
            // Replace the entire prompt
            handleFormStateChange('prompt', selectedPrompt);
            setIsPromptLibraryOpen(false); // Close modal after selecting a full prompt
        }
    };

    const handleAmbianceChange = (category: string, presetId: string) => {
        setSelectedAmbiance(prev => {
            const newAmbiance = { ...prev };
            // For single-select categories
            if (category === 'time' || category === 'weather') {
                if (newAmbiance[category] === presetId) {
                    delete newAmbiance[category]; // Toggle off
                } else {
                    newAmbiance[category] = presetId;
                }
            } else { // For multi-select categories like 'lighting', 'context'
                const currentSelection = (newAmbiance[category] as string[]) || [];
                if (currentSelection.includes(presetId)) {
                    newAmbiance[category] = currentSelection.filter(id => id !== presetId);
                } else {
                    newAmbiance[category] = [...currentSelection, presetId];
                }
                if ((newAmbiance[category] as string[]).length === 0) {
                    delete newAmbiance[category];
                }
            }
            return newAmbiance;
        });
    };
    
    // --- API HANDLERS ---
    
    // Generic submit handler
    const handleSubmit = async () => {
        if (!activeFeature) return;

        setError(null);
        setLoadingAction('generate');
        setGeneratedImages(null);
        setGeneratedVideoUrl(null);
        setGeneratedText(null);
        setCostEstimationResult(null);
        setComplianceCheckResult(null);
        setMapAnalysisResult(null);
        setGenerationProgress(language === 'vi' ? 'Đang khởi tạo...' : 'Initializing...');

        // Build combined ambiance prompt
        const combinedAmbiancePrompt = Object.entries(selectedAmbiance).flatMap(([category, selection]) => {
            const presetsToFind = Array.isArray(selection) ? selection : [selection];
            return presetsToFind.map(presetId => {
                const preset = AMBIANCE_PRESETS.find(p => p.id === presetId);
                return preset ? preset[`prompt_${language}`] : '';
            });
        }).filter(Boolean).join(', ');
        
        try {
            // Video Generation
            const isVideoFeature = ['text-to-video', 'image-to-video'].includes(activeFeature.id);
            if(isVideoFeature) {
                // Video features require API key selection
                if (window.aistudio && !await window.aistudio.hasSelectedApiKey()) {
                    await window.aistudio.openSelectKey();
                }

                setGenerationProgress(language === 'vi' ? 'Đang tạo video... Việc này có thể mất vài phút.' : 'Generating video... this may take a few minutes.');
                
                const sourceImage = activeFeature.id === 'image-to-video' ? (croppedImageFile || imageFiles[0]) : null;
                let operation = await geminiService.generateVideo(formState.prompt, sourceImage, formState);

                while (!operation.done) {
                    await new Promise(resolve => setTimeout(resolve, 10000));
                    operation = await geminiService.getVideosOperation(operation);
                    setGenerationProgress(language === 'vi' ? 'Đang xử lý video...' : 'Processing video...');
                }

                const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
                if (downloadLink && process.env.API_KEY) {
                    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
                    const videoBlob = await response.blob();
                    const videoUrl = URL.createObjectURL(videoBlob);
                    setGeneratedVideoUrl(videoUrl);
                } else {
                    throw new Error("Video generation succeeded, but the download link was not found.");
                }
            } 
            // Text Generation
            else if (['video-script-generator', 'site-analysis', 'environmental-impact-analysis', 'cost-estimation', 'building-code-checker'].includes(activeFeature.id)) {
                 if (activeFeature.id === 'site-analysis') {
                    if (!mapLocation) {
                        throw new Error(language === 'vi' ? "Vui lòng chọn một vị trí trên bản đồ." : "Please select a location on the map.");
                    }
                    setGenerationProgress(language === 'vi' ? 'Đang phân tích địa điểm...' : 'Analyzing site...');
                    const result = await geminiService.analyzeMapLocation(mapLocation, language);
                    setMapAnalysisResult(result);
                 } else if (activeFeature.id === 'environmental-impact-analysis') {
                    if (!mapLocation) {
                        throw new Error(language === 'vi' ? "Vui lòng chọn một vị trí trên bản đồ." : "Please select a location on the map.");
                    }
                    setGenerationProgress(language === 'vi' ? 'Đang phân tích tác động môi trường...' : 'Analyzing environmental impact...');
                    const result = await geminiService.analyzeEnvironmentalImpact(formState, imageFiles[0], mapLocation, language);
                    setGeneratedText(result);
                } else if (activeFeature.id === 'cost-estimation') {
                    if (imageFiles.length === 0) throw new Error(language === 'vi' ? 'Vui lòng tải lên bản vẽ.' : 'Please upload drawings.');
                    setGenerationProgress(language === 'vi' ? 'Đang tính dự toán...' : 'Estimating cost...');
                    const result = await geminiService.estimateCost(formState, imageFiles, language);
                    setCostEstimationResult(result);
                } else if (activeFeature.id === 'building-code-checker') {
                    if (imageFiles.length === 0) throw new Error(language === 'vi' ? 'Vui lòng tải lên bản vẽ.' : 'Please upload drawings.');
                    if (!formState.location) throw new Error(language === 'vi' ? 'Vui lòng chọn vị trí dự án.' : 'Please select project location.');
                    setGenerationProgress(language === 'vi' ? 'Đang kiểm tra quy chuẩn...' : 'Checking compliance...');
                    const result = await geminiService.checkBuildingCodes(formState, imageFiles, language);
                    setGeneratedText(result);
                } else if (activeFeature.id === 'video-script-generator') {
                    setGenerationProgress(language === 'vi' ? 'Đang tạo ý tưởng kịch bản...' : 'Generating script ideas...');
                    const scriptText = await geminiService.generateScriptIdeas(formState, imageFiles[0] || null, language);
                    setGeneratedText({ analysisText: scriptText });
                }
            }
            // Image Generation
            else {
                const singleSourceImage = imageFiles.length > 0 ? imageFiles[0] : null;

                if (angleBatch.length > 0) {
                    setGenerationProgress(language === 'vi' ? `Đang chuẩn bị ${angleBatch.length} góc chụp...` : `Preparing ${angleBatch.length} angles...`);
                    const results: string[] = [];
                    for (let i = 0; i < angleBatch.length; i++) {
                        const angle = angleBatch[i];
                        setGenerationProgress(language === 'vi' ? `Đang tạo góc ${i + 1}/${angleBatch.length}: ${angle.name}` : `Generating angle ${i + 1}/${angleBatch.length}: ${angle.name}`);
                        const result = await geminiService.generateImage(activeFeature.id, formState, combinedAmbiancePrompt, imageFiles, maskDataUrl, referenceImages, compositeImage, moodboardImage, referenceImagePrompt, singleSourceImage, angle, contextLock, language);
                        results.push(result);
                        setGeneratedImages([...results]);
                    }
                } else {
                     setGenerationProgress(language === 'vi' ? 'Đang tạo hình ảnh...' : 'Generating image...');
                     const result = await geminiService.generateImage(activeFeature.id, formState, combinedAmbiancePrompt, imageFiles, maskDataUrl, referenceImages, compositeImage, moodboardImage, referenceImagePrompt, singleSourceImage, null, contextLock, language);
                     setGeneratedImages([result]);
                }
            }
        } catch (err: any) {
            console.error("Generation failed:", err);
            setError(err.message || (language === 'vi' ? 'Đã có lỗi xảy ra.' : 'An unknown error occurred.'));
        } finally {
            setLoadingAction(null);
            setGenerationProgress(null);
        }
    };
    
    // --- Other handlers ---
    const handleStartNew = () => {
        if (activeFeature) {
            handleSelectView({type: 'feature', id: activeFeature.id}, getInitialStateForFeature(activeFeature));
        }
    }

    const handleAnalyzeImage = async (imageSrc: string, prompt: string, featureId: string) => {
        setAnalysisResult({ imageSrc, prompt, analysis: '' });
        setIsAnalysisLoading(true);
        try {
            const analysis = await geminiService.analyzeGeneratedImage(imageSrc, prompt, featureId, language);
            setAnalysisResult({ imageSrc, prompt, analysis });
        } catch (err: any) {
            setAnalysisResult({ imageSrc, prompt, analysis: `Error: ${err.message}` });
        } finally {
            setIsAnalysisLoading(false);
        }
    };

    const handleCleanImage = async (imageSrc: string) => {
        setIsCleaning(true);
        try {
            const cleanedImageSrc = await geminiService.cleanImageArtifacts(imageSrc, language);
            setGeneratedImages(prev => prev ? prev.map(img => img === imageSrc ? cleanedImageSrc : img) : null);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsCleaning(false);
        }
    };
    
    const handleDeleteGeneratedImage = (imageSrc: string) => {
        setGeneratedImages(prev => prev ? prev.filter(img => img !== imageSrc) : null);
    };

    const handleContinueWith = (imageSrc: string, prompt: string) => {
        setContinueWithData({ imageSrc, prompt });
    };

    const handleContinueWithFeatureSelect = (featureId: string, imageSrc: string, prompt: string) => {
        const featureToLoad = FEATURES.find(f => f.id === featureId);
        if (!featureToLoad) return;

        const imageFile = dataURLtoFile(imageSrc, `continued-${Date.now()}.png`);

        const overrideState: Partial<HistoryState> = {
            ...getInitialStateForFeature(featureToLoad),
            imageFiles: [imageFile],
            formState: {
                ...(getInitialStateForFeature(featureToLoad).formState || {}),
                prompt: prompt,
            },
        };
        
        if (featureId === 'cava-mix') {
            overrideState.formState!['cava_base_image'] = imageFile;
        }

        handleSelectView({ type: 'feature', id: featureId }, overrideState);

        setContinueWithData(null);
    };

    const handleOpenCamera = (forControl: string | null) => {
        setIsCameraOpen({ forControl });
    };

    const handleCapture = (file: File) => {
        const controlId = isCameraOpen.forControl;
        if (controlId === 'main') {
            setImageFiles([file]);
        } else if (controlId) {
            handleFormStateChange(controlId, file);
        }
        setIsCameraOpen({ forControl: null });
    };

    const handleFindPOIs = async () => {
        if (!mapLocation) {
            setError(language === 'vi' ? 'Vui lòng chọn một vị trí trước.' : 'Please select a location first.');
            return;
        }
        setLoadingAction('find-pois');
        setError(null);
        try {
            const pois = await geminiService.getPointsOfInterest(mapLocation, language);
            setPointsOfInterest(pois);
        } catch (err: any) {
            setError(err.message || (language === 'vi' ? 'Không thể tìm thấy các điểm quan tâm.' : 'Could not find points of interest.'));
            setPointsOfInterest([]); // Clear old POIs on error
        } finally {
            setLoadingAction(null);
        }
    };

    const handleAICommand = async (command: string) => {
        if (!activeFeature) return;
        setLoadingAction('ai-command');
        setError(null);
        try {
            const result = await geminiService.executeAICommand(command, {
                formState,
                language,
                feature: activeFeature
            });
            if (result.newPrompt) {
                handleFormStateChange('prompt', result.newPrompt);
            }
        } catch (err: any) {
            setError(err.message || 'AI command failed.');
        } finally {
            setLoadingAction(null);
        }
    };

    const handleExpandPrompt = async () => {
        if (!formState.prompt) return;
        setLoadingAction('expand-prompt');
        setError(null);
        try {
            const result = await geminiService.expandPrompt(formState.prompt, language);
            if (result.expandedPrompt) {
                handleFormStateChange('prompt', result.expandedPrompt);
            }
        } catch (err: any) {
            setError(err.message || 'Failed to expand prompt.');
        } finally {
            setLoadingAction(null);
        }
    };
    
    const handleSuggestAngles = async () => {
        setIsSuggestingAngles(true);
        setError(null);
        try {
            const sourceImage = imageFiles.length > 0 ? imageFiles[0] : null;
            const results = await geminiService.suggestAnglePrompts(formState.prompt || '', sourceImage, language);
            const newSuggestions = results.map(r => ({
                id: `sugg-${Date.now()}-${Math.random()}`,
                name: r.name,
                prompt: r.prompt,
            }));
            setSuggestedAngles(newSuggestions);
        } catch (err: any) {
            setError(err.message || 'Failed to suggest angles.');
            setSuggestedAngles([]); // Clear old suggestions on error
        } finally {
            setIsSuggestingAngles(false);
        }
    };
    
    const handleCopilotAction = async (action: CopilotAction) => {
        if (!action) return;

        setAgentMessages(prev => [...prev, {
            id: `action-${Date.now()}`,
            role: 'system',
            type: 'action_log',
            action: action,
            timestamp: Date.now()
        }]);

        switch (action.action) {
            case 'set_form_state':
                if (action.payload) {
                    Object.entries(action.payload).forEach(([key, value]) => {
                        handleFormStateChange(key, value);
                    });
                }
                break;
            case 'switch_feature':
                if (action.payload?.featureId && FEATURES.some(f => f.id === action.payload.featureId)) {
                    handleSelectView({ type: 'feature', id: action.payload.featureId });
                }
                break;
            case 'submit_generation':
                await handleSubmit();
                break;
            case 'answer_question':
                if (action.payload?.text) {
                     setAgentMessages(prev => [...prev, {
                        id: `resp-${Date.now()}`,
                        role: 'agent',
                        type: 'message',
                        content: action.payload.text,
                        timestamp: Date.now()
                    }]);
                }
                break;
            case 'no_op':
            default:
                break;
        }
    };

    const handleAgentTextMessage = async (text: string) => {
        setIsAgentLoading(true);
        setAgentMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', type: 'message', content: text, timestamp: Date.now() }]);

        try {
            // @ts-ignore
            const canvas = await html2canvas(document.body, {
                logging: false,
                useCORS: true,
                ignoreElements: (element) => element.closest('.animate-pulse-glow') !== null,
            });
            const imageB64 = canvas.toDataURL('image/jpeg', 0.7);

            const appContext = {
                feature: activeFeature,
                formState,
                features: FEATURES
            };

            const action = await geminiService.getCopilotAction(text, imageB64, appContext, language);
            await handleCopilotAction(action);
        } catch (err: any) {
            console.error("Copilot text command failed:", err);
            setAgentMessages(prev => [...prev, { id: `err-${Date.now()}`, role: 'agent', type: 'message', content: `Sorry, an error occurred: ${err.message}`, timestamp: Date.now() }]);
        } finally {
            setIsAgentLoading(false);
        }
    };


    if (!isHydrated && !isAppStarted) {
        return <SplashScreen onStart={() => setIsAppStarted(true)} language={language} />;
    }

    return (
        <div className="h-screen w-screen bg-neutral-900 text-white flex flex-col font-sans overflow-hidden">
            {!isAppStarted ? (
                <SplashScreen onStart={() => setIsAppStarted(true)} language={language} />
            ) : (
            <>
                <Header
                    appName={APP_NAME}
                    language={language}
                    onLanguageChange={setLanguage}
                    onGoHome={() => handleSelectView({ type: 'feature', id: 'concept-art'})}
                    onToggleUserGuide={() => setIsUserGuideOpen(p => !p)}
                    onToggleLegalModal={() => setIsLegalModalOpen(p => !p)}
                    onToggleAboutModal={() => setIsAboutModalOpen(p => !p)}
                    onTogglePromptLibrary={() => setIsPromptLibraryOpen(p => !p)}
                    onToggleMainMenu={() => setIsMainMenuOpen(p => !p)}
                    onToggleQuickSearch={() => setIsQuickSearchOpen(p => !p)}
                    isMobile={isMobile}
                />
                <div className="flex-1 flex overflow-hidden">
                    {!isMobile && <Sidebar 
                        language={language} 
                        activeView={activeView} 
                        onSelectView={handleSelectView} 
                        onTogglePromptLibrary={() => setIsPromptLibraryOpen(p => !p)}
                        onToggleHistory={() => setIsHistoryOpen(p => !p)}
                        onToggleAgent={() => setIsAgentOpen(p => !p)}
                        isAgentActive={isAgentListening || isAgentLoading}
                    />}
                    <div className="flex-1 flex flex-col overflow-hidden relative">
                        {activeView.type === 'feature' && <ToolsNavbar language={language} activeView={activeView} onSelectView={handleSelectView} features={FEATURES} />}
                        <div className="flex-1 flex overflow-hidden">
                            <main className="flex-1 flex flex-col relative overflow-hidden">
                               {activeView.type === 'dashboard' && <AdminDashboard language={language} />}
                               {activeView.type === 'gallery' && <GalleryView language={language} items={galleryItems} features={FEATURES} onToggleFavorite={(id) => setGalleryItems(items => items.map(it => it.id === id ? {...it, favorite: !it.favorite} : it))} onDelete={(id) => setGalleryItems(items => items.filter(it => it.id !== id))} onItemSelect={(item) => setActiveDetailItem(item)} isMobile={isMobile} />}
                               {activeView.type === 'custom-angles' && <CustomAnglesView language={language} presets={customAnglePresets} categories={CUSTOM_ANGLE_CATEGORIES} onAdd={(p) => setCustomAnglePresets(prev => [...prev, {...p, id: `custom-${Date.now()}`}])} onUpdate={(p) => setCustomAnglePresets(prev => prev.map(pr => pr.id === p.id ? p : pr))} onDelete={(id) => setCustomAnglePresets(prev => prev.filter(p => p.id !== id))} />}
                               {activeView.type === 'feature' && <MainPanel 
                                    language={language} 
                                    feature={activeFeature} 
                                    features={FEATURES}
                                    formState={formState}
                                    imageFiles={imageFiles}
                                    onImageFilesChange={setImageFiles}
                                    generatedImages={generatedImages}
                                    generatedVideoUrl={generatedVideoUrl}
                                    generatedText={generatedText?.analysisText}
                                    isLoading={!!loadingAction}
                                    isCleaning={isCleaning}
                                    error={error}
                                    onImageCropped={setCroppedImageFile}
                                    maskingSettings={maskingSettings}
                                    onMaskingSettingsChange={setMaskingSettings}
                                    onMaskChange={setMaskDataUrl}
                                    activeMaskTool={activeMaskTool}
                                    onActiveMaskToolChange={setActiveMaskTool}
                                    prompt={formState.prompt || ''}
                                    onPromptChange={(p) => handleFormStateChange('prompt', p)}
                                    generationProgress={generationProgress}
                                    onContinueWith={handleContinueWith}
                                    mapLocation={mapLocation}
                                    onMapLocationChange={setMapLocation}
                                    mapSelectionMode={mapSelectionMode}
                                    onSelectionEnd={(dataUrl) => { setMapSelectionDataUrl(dataUrl); setMapSelectionMode('inactive'); }}
                                    onSelectionCancel={() => setMapSelectionMode('inactive')}
                                    pointsOfInterest={pointsOfInterest}
                                    onAnalyzeImage={handleAnalyzeImage}
                                    onCleanImage={handleCleanImage}
                                    onDeleteGeneratedImage={handleDeleteGeneratedImage}
                                    onOpenCamera={() => handleOpenCamera('main')}
                                    onToggleUserGuide={() => setIsUserGuideOpen(true)}
                                    onStartNew={handleStartNew}
                                    scaleReference={scaleReference}
                                    onScaleReferenceChange={setScaleReference}
                                />}
                            </main>
                            {activeView.type === 'feature' && !isMobile && (
                                <InspectorPanel 
                                    language={language}
                                    feature={activeFeature}
                                    formState={formState}
                                    onFormStateChange={handleFormStateChange}
                                    loadingAction={loadingAction}
                                    onSubmit={handleSubmit}
                                    onAICommand={handleAICommand}
                                    onExpandPrompt={handleExpandPrompt}
                                    onFindPOIs={handleFindPOIs}
                                    pointsOfInterest={pointsOfInterest}
                                    onPointsOfInterestChange={setPointsOfInterest}
                                    imageFiles={imageFiles}
                                    onImageFilesChange={setImageFiles}
                                    activeMaskTool={activeMaskTool}
                                    onActiveMaskToolChange={setActiveMaskTool}
                                    maskingSettings={maskingSettings}
                                    onMaskingSettingsChange={setMaskingSettings}
                                    referenceImages={referenceImages}
                                    onReferenceImagesChange={setReferenceImages}
                                    compositeImage={compositeImage}
                                    onCompositeImageChange={setCompositeImage}
                                    referenceImageSelection={referenceImageSelection}
                                    onReferenceImageSelectionChange={setReferenceImageSelection}
                                    referenceImagePrompt={referenceImagePrompt}
                                    onReferenceImagePromptChange={setReferenceImagePrompt}
                                    moodboardImage={moodboardImage}
                                    onMoodboardImageChange={setMoodboardImage}
                                    customAnglePresets={customAnglePresets}
                                    // FIX: Changed customAngleCategories to CUSTOM_ANGLE_CATEGORIES to match the imported constant name.
                                    customAngleCategories={CUSTOM_ANGLE_CATEGORIES}
                                    angleBatch={angleBatch}
                                    onAngleBatchChange={setAngleBatch}
                                    contextLock={contextLock}
                                    onContextLockChange={setContextLock}
                                    selectedAmbiance={selectedAmbiance}
                                    onAmbianceChange={handleAmbianceChange}
                                    mapLocation={mapLocation}
                                    onMapLocationChange={setMapLocation}
                                    mapAnalysisResult={mapAnalysisResult}
                                    generatedText={generatedText}
                                    costEstimationResult={costEstimationResult}
                                    complianceCheckResult={complianceCheckResult}
                                    mapSelectionMode={mapSelectionMode}
                                    onSetMapSelectionMode={setMapSelectionMode}
                                    isApiKeySelected={isApiKeySelected}
                                    onSelectApiKey={() => {}}
                                    onOpenCamera={handleOpenCamera}
                                    onTogglePromptLibrary={() => setIsPromptLibraryOpen(p => !p)}
                                    promptLibrary={promptLibrary}
                                    suggestedAngles={suggestedAngles}
                                    isSuggestingAngles={isSuggestingAngles}
                                    onSuggestAngles={handleSuggestAngles}
                                    keyframes={keyframes}
                                    onKeyframesChange={setKeyframes}
                                />
                            )}
                        </div>
                    </div>
                    {isHistoryOpen && <HistoryPanel language={language} isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)} history={history} currentIndex={historyIndex} onRevert={() => {}} />}
                    <AIAgentSidePanel language={language} isOpen={isAgentOpen} onToggle={() => setIsAgentOpen(p => !p)} messages={agentMessages} isLoading={isAgentLoading} isListening={isAgentListening} currentTurn={currentTurn} onToggleListening={()=>{}} onResetChat={() => setAgentMessages([])} onSendTextMessage={handleAgentTextMessage} />
                </div>
                {isMobile && <MobileActionbar language={language} activeFeature={activeFeature} features={FEATURES} onSelectView={handleSelectView} onToggleInspectorPanel={() => setIsInspectorPanelOpen(p => !p)} onSubmit={handleSubmit} loadingAction={loadingAction}/>}
                
                {isMobile && activeView.type === 'feature' && (
                    <InspectorPanel
                        language={language}
                        feature={activeFeature}
                        formState={formState}
                        onFormStateChange={handleFormStateChange}
                        loadingAction={loadingAction}
                        onSubmit={handleSubmit}
                        onAICommand={handleAICommand}
                        onExpandPrompt={handleExpandPrompt}
                        onFindPOIs={handleFindPOIs}
                        pointsOfInterest={pointsOfInterest}
                        onPointsOfInterestChange={setPointsOfInterest}
                        imageFiles={imageFiles}
                        onImageFilesChange={setImageFiles}
                        activeMaskTool={activeMaskTool}
                        onActiveMaskToolChange={setActiveMaskTool}
                        maskingSettings={maskingSettings}
                        onMaskingSettingsChange={setMaskingSettings}
                        referenceImages={referenceImages}
                        onReferenceImagesChange={setReferenceImages}
                        compositeImage={compositeImage}
                        onCompositeImageChange={setCompositeImage}
                        referenceImageSelection={referenceImageSelection}
                        onReferenceImageSelectionChange={setReferenceImageSelection}
                        referenceImagePrompt={referenceImagePrompt}
                        onReferenceImagePromptChange={setReferenceImagePrompt}
                        moodboardImage={moodboardImage}
                        onMoodboardImageChange={setMoodboardImage}
                        customAnglePresets={customAnglePresets}
                        // FIX: Changed customAngleCategories to CUSTOM_ANGLE_CATEGORIES to match the imported constant name.
                        customAngleCategories={CUSTOM_ANGLE_CATEGORIES}
                        angleBatch={angleBatch}
                        onAngleBatchChange={setAngleBatch}
                        contextLock={contextLock}
                        onContextLockChange={setContextLock}
                        selectedAmbiance={selectedAmbiance}
                        onAmbianceChange={handleAmbianceChange}
                        mapLocation={mapLocation}
                        onMapLocationChange={setMapLocation}
                        mapAnalysisResult={mapAnalysisResult}
                        generatedText={generatedText}
                        costEstimationResult={costEstimationResult}
                        complianceCheckResult={complianceCheckResult}
                        mapSelectionMode={mapSelectionMode}
                        onSetMapSelectionMode={setMapSelectionMode}
                        isApiKeySelected={isApiKeySelected}
                        onSelectApiKey={() => {}}
                        onOpenCamera={handleOpenCamera}
                        onTogglePromptLibrary={() => setIsPromptLibraryOpen(p => !p)}
                        promptLibrary={promptLibrary}
                        suggestedAngles={suggestedAngles}
                        isSuggestingAngles={isSuggestingAngles}
                        onSuggestAngles={handleSuggestAngles}
                        keyframes={keyframes}
                        onKeyframesChange={setKeyframes}
                        isMobileSheet={true}
                        isOpen={isInspectorPanelOpen}
                        onClose={() => setIsInspectorPanelOpen(false)}
                    />
                )}

                {isUserGuideOpen && <UserGuideModal isOpen={isUserGuideOpen} onClose={() => setIsUserGuideOpen(false)} language={language} features={FEATURES} />}
                {isLegalModalOpen && <LegalModal isOpen={isLegalModalOpen} onClose={() => setIsLegalModalOpen(false)} language={language} />}
                {isAboutModalOpen && <AboutModal isOpen={isAboutModalOpen} onClose={() => setIsAboutModalOpen(false)} language={language} />}
                {isCameraOpen.forControl !== null && <CameraCapture isOpen={isCameraOpen.forControl !== null} onClose={() => setIsCameraOpen({forControl: null})} onCapture={handleCapture} language={language} />}
                {isPromptLibraryOpen && <PromptSuggestionsModal isOpen={isPromptLibraryOpen} onClose={() => setIsPromptLibraryOpen(false)} onSelect={handlePromptSelect} featureSuggestions={featureSuggestions} librarySuggestions={promptLibrary} language={language} />}
                {analysisResult && <ImageAnalysisModal isOpen={!!analysisResult} onClose={() => setAnalysisResult(null)} result={analysisResult} isLoading={isAnalysisLoading} language={language} />}
                {isQuickSearchOpen && <QuickSearchModal isOpen={isQuickSearchOpen} onClose={() => setIsQuickSearchOpen(false)} features={FEATURES} language={language} onSelectView={handleSelectView} recentFeatures={featureUsageQueue} />}
                {isMobile && <MainMenuDrawer isOpen={isMainMenuOpen} onClose={() => setIsMainMenuOpen(false)} language={language} activeView={activeView} onSelectView={handleSelectView} onToggleUserGuide={() => setIsUserGuideOpen(true)} onToggleLegalModal={() => setIsLegalModalOpen(true)} onToggleAboutModal={() => setIsAboutModalOpen(true)} onTogglePromptLibrary={() => setIsPromptLibraryOpen(true)} />}

                {activeDetailItem && <GalleryDetailView item={activeDetailItem} feature={FEATURES.find(f => f.id === activeDetailItem.featureId)} features={FEATURES} language={language} onClose={() => setActiveDetailItem(null)} onToggleFavorite={() => {}} onDelete={() => {}} onContinueWith={handleContinueWith} onAnalyzeImage={handleAnalyzeImage} />}
                {continueWithData && (
                    <ContinueWithModal
                        isOpen={!!continueWithData}
                        onClose={() => setContinueWithData(null)}
                        language={language}
                        features={FEATURES}
                        data={continueWithData}
                        onSelectFeature={handleContinueWithFeatureSelect}
                    />
                )}
            </>
            )}
        </div>
    );
};

// FIX: Add default export for the App component.
export default App;