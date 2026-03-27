

export type Language = 'en' | 'vi';

export type AppView = 
  | { type: 'feature'; id: string }
  | { type: 'dashboard' }
  | { type: 'gallery' }
  | { type: 'custom-angles' };

export interface ControlOption {
    value: string;
    label_en: string;
    label_vi: string;
}

export type ControlGroup = 'concept' | 'style' | 'context' | 'parameters' | 'output' | 'constraints' | 'ambiance' | 'reference_images';

export interface LockOption {
    id: string;
    label_en: string;
    label_vi: string;
    icon: string;
}

export interface Control {
    id:string;
    type: string;
    label_en: string;
    label_vi: string;
    defaultValue: any;
    group: ControlGroup;
    options?: ControlOption[];
    min?: number;
    max?: number;
    step?: number;
    lockOptions?: LockOption[];
}

export interface Feature {
    id: string;
    name_en: string;
    name_vi: string;
    description_en: string;
    description_vi: string;
    upload_type: 'none' | 'single' | 'multiple';
    controls: Control[];
}

export interface MaskingSettings {
    brushSize: number;
    feathering: number;
    maskOpacity: number;
    magicWandTolerance: number;
}

export type MaskTool = 'brush' | 'rectangle' | 'crop' | 'ai-select' | 'measure' | 'ai-select-sky' | 'lasso' | 'magic-wand';
export type SketchTool = 'brush' | 'eraser' | 'line' | 'rectangle' | 'circle' | 'ellipse' | 'polygon';

export interface SelectionRect {
    x: number;
    y: number;
    width: number;
    height: number;
    sourceWidth: number;
    sourceHeight: number;
}

export interface GalleryItem {
    id: string;
    src: string;
    prompt: string;
    featureId: string;
    timestamp: number;
    favorite: boolean;
    type: 'image' | 'video';
}

export interface CustomAnglePreset {
    id: string;
    name_en: string;
    name_vi: string;
    prompt: string;
    category: string;
    icon?: string;
}

export interface CustomAngleCategory {
    id: string;
    name_en: string;
    name_vi: string;
}

export interface GenerationFormState {
    [key: string]: any;
}

export interface FloorAreas {
  numFloors: number;
  floorDetails: { area: number }[];
  roofArea: number;
  terraceArea: number;
}

export interface Keyframe {
  id: string;
  name: string;
  prompt: string;
  transitionTime: number; // Time from previous keyframe, or hold time for the first one.
  yaw?: number;
  pitch?: number;
  distance?: number;
}

export interface ScaleReference {
  p1: { x: number; y: number };
  p2: { x: number; y: number };
  distance: number;
  unit: string;
  sourceWidth: number;
  sourceHeight: number;
}

export interface CostEstimationItem {
    category: string;
    itemName: string;
    unit: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
}
  
export interface CostDistributionItem {
    name: string; // For recharts
    value: number; // For recharts
    category_vi?: string;
}
  
export interface CostEstimationResult {
    summary: {
      totalCost: number;
      currency: string;
      confidenceLevel: string;
      assumptions: string[];
    };
    breakdown: CostEstimationItem[];
    costDistribution: CostDistributionItem[];
}

export interface ComplianceIssue {
    issue: string;
    severity: 'High' | 'Medium' | 'Low';
    codeReference: string;
    recommendation: string;
}

export interface ComplianceCheckResult {
    summary: string;
    issues: ComplianceIssue[];
}

export interface HistoryState {
    id: string;
    timestamp: number;
    action: string;
    featureId: string;
    formState: GenerationFormState;
    imageFiles: File[];
    croppedImageFile: File | null;
    moodboardImage: File | null;
    maskDataUrl: string | null;
    generatedImages: string[] | null;
    generatedVideoUrl: string | null;
    generatedText: MapAnalysis | null;
    costEstimationResult: CostEstimationResult | null;
    complianceCheckResult: ComplianceCheckResult | null;
    error: string | null;
    loadingAction: string | null;
    referenceImages: File[];
    compositeImage: File | null;
    referenceImageSelection: SelectionRect | null;
    referenceImagePrompt: string;
    selectedAmbiance: Record<string, any>;
    mapAnalysisResult: MapAnalysis | null;
    mapSelectionMode: MapSelectionMode;
    pointsOfInterest: PointOfInterest[];
    angleBatch: AngleBatchItem[];
    contextLock: ContextLockSettings;
    mapLocation: MapCoordinates | null;
    maskingSettings: MaskingSettings;
    activeMaskTool: MaskTool;
    scaleReference: ScaleReference | null;
    keyframes: Keyframe[];
}

export interface MapCoordinates {
    lat: number;
    lng: number;
}

export type MapSelectionMode = 'inactive' | 'selecting';

export interface PointOfInterest {
    name: string;
    type: string;
    description: string;
    lat: number;
    lng: number;
}

export interface AngleBatchItem {
    id: string;
    name: string;
    prompt: string;
    yaw?: number;
    pitch?: number;
    distance?: number;
}

export interface ContextLockSettings {
    subject: boolean;
    background: boolean;
    lighting: boolean;
    style: boolean;
    composition: boolean;
}

export type CopilotAction = {
    action: 'set_form_state' | 'switch_feature' | 'submit_generation' | 'answer_question' | 'no_op';
    payload: any;
    explanation: string;
};

export interface CopilotMessage {
  id: string;
  role: 'user' | 'agent' | 'system';
  type: 'message' | 'action_log';
  content?: string;
  action?: CopilotAction;
  timestamp: number;
}

export interface MapAnalysis {
    analysisText: string;
    sources?: {
        uri: string;
        title: string;
    }[];
}

export interface AmbianceCategory {
    id: string;
    name_en: string;
    name_vi: string;
}

export interface AmbiancePreset {
    id: string;
    category: string;
    name_en: string;
    name_vi: string;
    prompt_en: string;
    prompt_vi: string;
    icon: string;
}