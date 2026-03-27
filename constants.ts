import { Feature, CustomAnglePreset, CustomAngleCategory, GalleryItem, AmbianceCategory, AmbiancePreset, Language, LockOption, Control, ControlGroup } from './types';

export const APP_NAME: { [key in Language]: string } = {
    en: 'DMP. AI Concept Studio Pro',
    vi: 'DMP. AI Concept Studio Pro',
};

// FIX: Add CONTROL_GROUP_LABELS export
export const CONTROL_GROUP_LABELS: { [key: string]: { [key in Language]: string } } = {
    concept: { en: 'Core Concept', vi: 'Ý tưởng & Đầu vào' },
    style: { en: 'Style & Material', vi: 'Phong cách & Vật liệu' },
    context: { en: 'Context & Environment', vi: 'Bối cảnh & Môi trường' },
    parameters: { en: 'Parameters', vi: 'Thông số' },
    output: { en: 'Output', vi: 'Đầu ra' },
    constraints: { en: 'Constraints', vi: 'Ràng buộc' },
    ambiance: { en: 'Ambiance', vi: 'Không khí' },
    reference_images: { en: 'Reference Images', vi: 'Ảnh tham chiếu' }
};

export const featureCategories: Record<Language, Record<string, string[]>> = {
  en: {
    "Core Generation": ['concept-art', 'sketch-to-image', 'image-variation', 'freehand-sketch'],
    "Architecture & Planning": ['architecture-design-pro', 'layout-planner', 'model-to-photoreal', 'building-code-checker', 'cost-estimation', 'urban-planning-pro', 'interior-design-pro', '2d-to-3d-perspective', '2d-to-2.5d-render', 'consistent-angles'],
    "Photo Editing": ['ai-inpainting-editor', 'ai-smart-photo-edit', 'sky-replacement', 'watermark-remover', 'image-upscaling', 'material-applicator'],
    "Creative & Video": ['moodboard-generator', 'image-prompt', 'cava-mix', 'layout-generator', 'image-to-video', 'architectural-movie']
  },
  vi: {
    "Sáng tạo cốt lõi": ['concept-art', 'sketch-to-image', 'image-variation', 'freehand-sketch'],
    "Kiến trúc & Quy hoạch": ['architecture-design-pro', 'layout-planner', 'model-to-photoreal', 'building-code-checker', 'cost-estimation', 'urban-planning-pro', 'interior-design-pro', '2d-to-3d-perspective', '2d-to-2.5d-render', 'consistent-angles'],
    "Chỉnh sửa ảnh": ['ai-inpainting-editor', 'ai-smart-photo-edit', 'sky-replacement', 'watermark-remover', 'image-upscaling', 'material-applicator'],
    "Sáng tạo & Video": ['moodboard-generator', 'image-prompt', 'cava-mix', 'layout-generator', 'image-to-video', 'architectural-movie']
  }
};

const COMMON_ARCHITECTURAL_LOCKS: LockOption[] = [
    { id: 'lock_dimensions', label_en: 'Lock Dimensions & Massing', label_vi: 'Khóa Kích thước & Hình khối', icon: 'LockDimensions' },
    { id: 'lock_spatial_layout', label_en: 'Lock Spatial Layout', label_vi: 'Khóa Bố cục Không gian', icon: 'LockLayout' },
    { id: 'lock_openings', label_en: 'Lock Door/Window Positions', label_vi: 'Khóa Vị trí Cửa', icon: 'LockOpenings' },
    { id: 'lock_floor_plan', label_en: 'Lock Functional Floor Plan', label_vi: 'Khóa Mặt bằng Công năng', icon: 'LockFloorPlan' },
];

const STYLE_COMPONENTS_LOCKS: LockOption[] = [
    { id: 'composition', label_en: 'Composition', label_vi: 'Bố cục', icon: 'Composition' },
    { id: 'color_palette', label_en: 'Color Palette', label_vi: 'Bảng màu', icon: 'ColorPalette' },
    { id: 'style', label_en: 'Art Style', label_vi: 'Phong cách', icon: 'Style' },
    { id: 'subject_matter', label_en: 'Subject Matter', label_vi: 'Chủ thể', icon: 'Subject' },
];

export const CONTEXT_LOCK_OPTIONS: LockOption[] = [
    { id: 'subject', label_en: 'Lock Subject', label_vi: 'Khóa Chủ thể', icon: 'Subject' },
    { id: 'background', label_en: 'Lock Background', label_vi: 'Khóa Bối cảnh', icon: 'Background' },
    { id: 'lighting', label_en: 'Lock Lighting', label_vi: 'Khóa Ánh sáng', icon: 'Lighting' },
    { id: 'style', label_en: 'Lock Style', label_vi: 'Khóa Phong cách', icon: 'Style' },
    { id: 'composition', label_en: 'Lock Composition', label_vi: 'Khóa Bố cục', icon: 'Composition' },
];

export const CONTEXT_LOCK_CONTROL: Control = {
    id: 'context_locks',
    type: 'context-lock',
    label_en: 'Context Locks',
    label_vi: 'Khóa Bối cảnh',
    defaultValue: { subject: true, background: false, lighting: false, style: true, composition: false },
    group: 'constraints',
    lockOptions: CONTEXT_LOCK_OPTIONS,
};

// FIX: Export REFERENCE_IMAGES_CONTROL to resolve import error in InspectorPanel.tsx.
export const REFERENCE_IMAGES_CONTROL: Control = {
    id: 'reference-images',
    type: 'multi-image-upload',
    label_en: 'Reference Images',
    label_vi: 'Ảnh tham chiếu',
    defaultValue: [],
    group: 'reference_images'
};


const ANGLE_CONTROL: Control = {
  id: 'visual-angle-selector',
  type: 'visual-angle-selector',
  label_en: 'Multi-Angle Generation',
  label_vi: 'Tạo nhiều góc chụp',
  defaultValue: [],
  group: 'output'
};

const ASPECT_RATIO_CONTROL: Control = {
  id: 'aspect_ratio',
  type: 'select',
  label_en: 'Aspect Ratio',
  label_vi: 'Tỷ lệ',
  group: 'output',
  defaultValue: '16:9',
  options: [
    { value: '1:1', label_en: 'Square (1:1)', label_vi: 'Vuông (1:1)' },
    { value: '4:3', label_en: 'Landscape (4:3)', label_vi: 'Ngang (4:3)' },
    { value: '3:2', label_en: 'Photo (3:2)', label_vi: 'Ảnh (3:2)' },
    { value: '16:9', label_en: 'Widescreen (16:9)', label_vi: 'Rộng (16:9)' },
    { value: '3:4', label_en: 'Portrait (3:4)', label_vi: 'Dọc (3:4)' },
    { value: '9:16', label_en: 'Tall (9:16)', label_vi: 'Cao (9:16)' },
  ]
};

const IMAGE_QUALITY_CONTROL: Control = {
    id: 'image_quality', type: 'select', label_en: 'Image Quality', label_vi: 'Chất lượng Hình ảnh',
    options: [
        { value: 'hd', label_en: 'HD (1280x720)', label_vi: 'HD (1280x720)' },
        { value: 'fullhd', label_en: 'Full HD (1920x1080)', label_vi: 'Full HD (1920x1080)' },
        { value: '4k', label_en: '4K Resolution', label_vi: 'Độ phân giải 4K' },
        { value: '8k', label_en: '8K Resolution', label_vi: 'Độ phân giải 8K' },
    ],
    defaultValue: '4k',
    group: 'output'
};

export const OUTPUT_FORMAT_CONTROL: Control = {
  id: 'output_format',
  type: 'output-format',
  label_en: 'Output Format',
  label_vi: 'Định dạng Đầu ra',
  defaultValue: { format: 'png', quality: 92 },
  group: 'output',
};

const NEGATIVE_PROMPT_CONTROL: Control = {
    id: 'negative_prompt',
    type: 'textarea',
    label_en: 'Negative Prompt (what to avoid)',
    label_vi: 'Mô tả loại trừ (những gì cần tránh)',
    defaultValue: '',
    group: 'concept'
};

const DETAIL_LEVEL_CONTROL: Control = {
    id: 'detail_level', type: 'slider', label_en: 'Level of Detail', label_vi: 'Mức độ chi tiết', 
    min: 1, max: 3, step: 1, defaultValue: 2, group: 'parameters'
};

const COMMON_EXTERIOR_ARCHITECTURAL_STYLES = [
    { value: 'modern', label_en: 'Modern', label_vi: 'Hiện đại' },
    { value: 'minimalist', label_en: 'Minimalist', label_vi: 'Tối giản' },
    { value: 'indochine_exterior', label_en: 'Indochine (Exterior)', label_vi: 'Đông Dương (Ngoại thất)' },
    { value: 'neoclassical', label_en: 'Neoclassical', label_vi: 'Tân cổ điển' },
    { value: 'brutalism', label_en: 'Brutalism', label_vi: 'Thô mộc (Brutalism)' },
    { value: 'deconstructivism', label_en: 'Deconstructivism', label_vi: 'Giải cấu trúc' },
    { value: 'tropical_modern', label_en: 'Tropical Modern', label_vi: 'Hiện đại Nhiệt đới' },
    { value: 'futuristic', label_en: 'Futuristic', label_vi: 'Tương lai' },
    { value: 'traditional_vietnamese', label_en: 'Traditional Vietnamese', label_vi: 'Việt Nam truyền thống' },
    { value: 'photorealistic', label_en: 'Photorealistic', label_vi: 'Chân thực' },
];

const ARCHITECTURAL_STYLES_WITH_NONE = [
    { value: 'none', label_en: 'None', label_vi: 'Không có' },
    ...COMMON_EXTERIOR_ARCHITECTURAL_STYLES
];

const COMMON_INTERIOR_DESIGN_STYLES = [
    { value: 'modern', label_en: 'Modern', label_vi: 'Hiện đại' },
    { value: 'minimalist', label_en: 'Minimalist', label_vi: 'Tối giản' },
    { value: 'scandinavian', label_en: 'Scandinavian', label_vi: 'Bắc Âu (Scandinavian)' },
    { value: 'indochine_interior', label_en: 'Indochine (Interior)', label_vi: 'Đông Dương (Nội thất)' },
    { value: 'neoclassical_interior', label_en: 'Neoclassical (Interior)', label_vi: 'Tân cổ điển (Nội thất)' },
    { value: 'mid_century_modern', label_en: 'Mid-Century Modern', label_vi: 'Hiện đại Giữa thế kỷ' },
    { value: 'japandi', label_en: 'Japandi', label_vi: 'Japandi (Nhật Bản & Bắc Âu)' },
    { value: 'wabi_sabi', label_en: 'Wabi-Sabi', label_vi: 'Wabi-Sabi' },
    { value: 'industrial', label_en: 'Industrial', label_vi: 'Công nghiệp' },
];

const COMMON_BUILDING_TYPES = [
    // --- Residential ---
    { value: 'townhouse', label_en: 'Townhouse', label_vi: 'Nhà phố' },
    { value: 'terraced_house', label_en: 'Terraced House', label_vi: 'Nhà liên kế' },
    { value: 'shophouse', label_en: 'Shophouse', label_vi: 'Nhà phố thương mại (Shophouse)' },
    { value: 'detached_villa', label_en: 'Detached Villa', label_vi: 'Biệt thự đơn lập' },
    { value: 'semi_detached_villa', label_en: 'Semi-detached Villa', label_vi: 'Biệt thự song lập' },
    { value: 'garden_villa', label_en: 'Garden Villa', label_vi: 'Biệt thự vườn' },
    { value: 'apartment_building', label_en: 'Apartment Building / Condo', label_vi: 'Chung cư / Căn hộ' },
    { value: 'penthouse', label_en: 'Penthouse', label_vi: 'Căn hộ áp mái (Penthouse)' },
    
    // --- Commercial ---
    { value: 'office_building', label_en: 'Office Building', label_vi: 'Tòa nhà văn phòng' },
    { value: 'skyscraper', label_en: 'Skyscraper', label_vi: 'Nhà chọc trời' },
    { value: 'shopping_mall', label_en: 'Shopping Mall', label_vi: 'Trung tâm thương mại' },
    { value: 'showroom', label_en: 'Showroom', label_vi: 'Phòng trưng bày (Showroom)' },
    { value: 'commercial_complex', label_en: 'Commercial Complex', label_vi: 'Tổ hợp thương mại' },
    { value: 'mixed_use_building', label_en: 'Mixed-use Building', label_vi: 'Tòa nhà hỗn hợp' },

    // --- Hospitality ---
    { value: 'restaurant', label_en: 'Restaurant', label_vi: 'Nhà hàng' },
    { value: 'cafe', label_en: 'Cafe', label_vi: 'Quán cà phê' },
    { value: 'hotel', label_en: 'Hotel', label_vi: 'Khách sạn' },
    { value: 'resort_villa', label_en: 'Resort & Villa', label_vi: 'Nghỉ dưỡng & Biệt thự' },
    
    // --- Institutional / Public ---
    { value: 'hospital', label_en: 'Hospital', label_vi: 'Bệnh viện' },
    { value: 'school', label_en: 'School / University', label_vi: 'Trường học / Đại học' },
    { value: 'library', label_en: 'Library', label_vi: 'Thư viện' },
    { value: 'government_building', label_en: 'Government Building / City Hall', label_vi: 'Tòa nhà chính phủ / Tòa thị chính' },
    { value: 'airport_terminal', label_en: 'Airport Terminal', label_vi: 'Nhà ga sân bay' },
    { value: 'train_station', label_en: 'Train Station', label_vi: 'Ga tàu hỏa' },
    
    // --- Cultural / Entertainment ---
    { value: 'museum', label_en: 'Museum', label_vi: 'Bảo tàng' },
    { value: 'cultural_center', label_en: 'Cultural Center', label_vi: 'Trung tâm văn hóa' },
    { value: 'theater_opera_house', label_en: 'Theater / Opera House', label_vi: 'Nhà hát / Nhà hát lớn' },
    { value: 'stadium_sports_complex', label_en: 'Stadium / Sports Complex', label_vi: 'Sân vận động / Tổ hợp thể thao' },
    { value: 'pagoda_temple', label_en: 'Pagoda / Temple', label_vi: 'Đình / Chùa' },

    // --- Industrial ---
    { value: 'factory_workshop', label_en: 'Factory / Industrial Workshop', label_vi: 'Nhà máy / Xưởng công nghiệp' },
];

const COMMON_URBAN_PROJECT_TYPES = [
    { value: 'modern_urban_area', label_en: 'Modern Urban Area', label_vi: 'Quy hoạch Khu đô thị' },
    { value: 'rural_master_plan', label_en: 'Rural Master Plan', label_vi: 'Quy hoạch Nông thôn' },
    { value: 'public_square', label_en: 'Public Square', label_vi: 'Quảng trường' },
    { value: 'public_park', label_en: 'Public Park / Green Space', label_vi: 'Công viên / Không gian xanh' },
    { value: 'residential_area', label_en: 'Residential Area', label_vi: 'Khu dân cư' },
    { value: 'city_center_revitalization', label_en: 'City Center Revitalization', label_vi: 'Cải tạo Trung tâm Thành phố' },
    { value: 'waterfront_development', label_en: 'Waterfront Development', label_vi: 'Phát triển Bờ sông' },
    { value: 'resort_master_plan', label_en: 'Resort Master Plan', label_vi: 'Quy hoạch Khu nghỉ dưỡng' },
    { value: 'sports_complex_master_plan', label_en: 'Sports Complex Master Plan', label_vi: 'Quy hoạch Khu phức hợp thể thao' },
    { value: 'commercial_center_master_plan', label_en: 'Commercial Center Master Plan', label_vi: 'Quy hoạch Trung tâm thương mại' },
    { value: 'hospital_campus_plan', label_en: 'Hospital Campus Plan', label_vi: 'Quy hoạch Bệnh viện' },
    { value: 'school_university_campus_plan', label_en: 'School/University Campus Plan', label_vi: 'Quy hoạch Trường học / Đại học' },
    { value: 'museum_cultural_quarter', label_en: 'Museum & Cultural Quarter', label_vi: 'Quy hoạch Khu Bảo tàng & Văn hóa' },
    { value: 'industrial_eco_park', label_en: 'Industrial Eco-Park', label_vi: 'Khu công nghiệp Sinh thái' },
    { value: 'transportation_hub', label_en: 'Transportation Infrastructure', label_vi: 'Hạ tầng giao thông' },
];

const COMMON_INTERIOR_ROOM_TYPES = [
    // --- Residential ---
    { value: 'living_room', label_en: 'Living Room', label_vi: 'Phòng khách' },
    { value: 'bedroom', label_en: 'Bedroom', label_vi: 'Phòng ngủ' },
    { value: 'kitchen', label_en: 'Kitchen', label_vi: 'Bếp' },
    { value: 'bathroom', label_en: 'Bathroom', label_vi: 'Phòng tắm' },
    { value: 'home_office', label_en: 'Home Office', label_vi: 'Văn phòng tại nhà' },
    { value: 'townhouse_interior', label_en: 'Townhouse Interior', label_vi: 'Nội thất Nhà phố' },
    { value: 'villa_interior', label_en: 'Villa Interior', label_vi: 'Nội thất Biệt thự' },
    { value: 'apartment', label_en: 'Apartment', label_vi: 'Căn hộ chung cư' },
    { value: 'studio', label_en: 'Studio', label_vi: 'Studio' },
    
    // --- Commercial / Office ---
    { value: 'office_lobby', label_en: 'Office Lobby', label_vi: 'Sảnh văn phòng' },
    { value: 'open_plan_office', label_en: 'Open-plan Office', label_vi: 'Văn phòng không gian mở' },
    { value: 'boardroom', label_en: 'Boardroom / Meeting Room', label_vi: 'Phòng họp' },
    { value: 'retail_shop', label_en: 'Retail / Fashion Shop', label_vi: 'Shop Bán lẻ / Thời trang' },
    { value: 'showroom_interior', label_en: 'Showroom Interior', label_vi: 'Nội thất Showroom' },
    { value: 'shopping_mall_common_area', label_en: 'Shopping Mall Common Area', label_vi: 'Khu vực chung TTTM' },
    { value: 'supermarket_interior', label_en: 'Supermarket Interior', label_vi: 'Nội thất Siêu thị' },

    // --- Hospitality ---
    { value: 'restaurant', label_en: 'Restaurant', label_vi: 'Nhà hàng' },
    { value: 'cafe', label_en: 'Cafe', label_vi: 'Quán cà phê' },
    { value: 'eatery', label_en: 'Eatery / Food Stall', label_vi: 'Quán ăn' },
    { value: 'hotel_lobby', label_en: 'Hotel Lobby', label_vi: 'Sảnh khách sạn' },
    { value: 'hotel_room', label_en: 'Hotel Room', label_vi: 'Phòng khách sạn' },
    { value: 'resort_lobby_villa', label_en: 'Resort Lobby / Villa', label_vi: 'Sảnh / Biệt thự nghỉ dưỡng' },

    // --- Public / Institutional ---
    { value: 'hospital_lobby_room', label_en: 'Hospital Lobby / Patient Room', label_vi: 'Sảnh / Phòng bệnh' },
    { value: 'classroom', label_en: 'Classroom', label_vi: 'Lớp học' },
    { value: 'library_interior', label_en: 'Library Interior', label_vi: 'Nội thất Thư viện' },
    { value: 'airport_lounge', label_en: 'Airport Lounge / Terminal', label_vi: 'Phòng chờ / Nhà ga Sân bay' },

    // --- Cultural / Entertainment ---
    { value: 'museum_exhibition', label_en: 'Museum Exhibition Space', label_vi: 'Không gian trưng bày Bảo tàng' },
    { value: 'theater_auditorium', label_en: 'Theater Auditorium', label_vi: 'Khán phòng Nhà hát' },
    { value: 'pagoda_temple_interior', label_en: 'Pagoda / Temple Interior', label_vi: 'Nội thất Đình / Chùa' },
    
    // --- Industrial ---
    { value: 'factory_floor', label_en: 'Factory Floor / Workshop', label_vi: 'Không gian Nhà xưởng' },
];

const COMMON_PRIMARY_MATERIALS = [
    { value: 'concrete_and_steel', label_en: 'Concrete & Steel', label_vi: 'Bê tông & Thép' },
    { value: 'glass_and_greenery', label_en: 'Glass & Greenery', label_vi: 'Kính & Cây xanh' },
    { value: 'brick_and_wood', label_en: 'Brick & Wood', label_vi: 'Gạch & Gỗ' },
    { value: 'local_natural_materials', label_en: 'Local & Natural Materials', label_vi: 'Vật liệu Địa phương & Tự nhiên' },
];


export const FEATURES: Feature[] = [
    {
        id: 'concept-art',
        name_en: 'Concept Art',
        name_vi: 'Nghệ thuật ý tưởng',
        description_en: 'Generate high-fidelity concept art from a simple text description.',
        description_vi: 'Tạo nghệ thuật ý tưởng chi tiết cao từ mô tả văn bản đơn giản.',
        upload_type: 'none',
        controls: [
            { id: 'prompt', type: 'prompt', label_en: 'Prompt', label_vi: 'Mô tả', defaultValue: { en: 'Architectural sketch of a modern house with clean lines, emphasizing wood and glass materials, architectural drawing style, photorealistic.', vi: 'Bản phác thảo kiến trúc của một ngôi nhà hiện đại với các đường nét rõ ràng, nhấn mạnh vào vật liệu gỗ và kính, phong cách bản vẽ kiến trúc, chân thực.' }, group: 'concept' },
            NEGATIVE_PROMPT_CONTROL,
            { id: 'style', type: 'select', label_en: 'Art Style', label_vi: 'Phong cách nghệ thuật', options: [
                { value: 'cyberpunk', label_en: 'Cyberpunk', label_vi: 'Cyberpunk' },
                { value: 'fantasy', label_en: 'Fantasy', label_vi: 'Fantasy' },
                { value: 'sci-fi', label_en: 'Sci-Fi', label_vi: 'Khoa học viễn tưởng' },
                { value: 'steampunk', label_en: 'Steampunk', label_vi: 'Steampunk' },
            ], defaultValue: 'cyberpunk', group: 'style' },
            {
                id: 'architectural_style',
                type: 'select',
                label_en: 'Architectural Style',
                label_vi: 'Phong cách Kiến trúc',
                options: ARCHITECTURAL_STYLES_WITH_NONE,
                defaultValue: 'modern',
                group: 'style'
            },
            DETAIL_LEVEL_CONTROL,
            { id: 'moodboard_reference', type: 'moodboard-reference', label_en: 'Moodboard Reference', label_vi: 'Tham chiếu Moodboard', defaultValue: null, group: 'context' },
            REFERENCE_IMAGES_CONTROL,
            CONTEXT_LOCK_CONTROL,
            IMAGE_QUALITY_CONTROL,
            ASPECT_RATIO_CONTROL,
            OUTPUT_FORMAT_CONTROL,
            ANGLE_CONTROL
        ]
    },
    {
        id: 'moodboard-generator',
        name_en: 'Moodboard Generator',
        name_vi: 'Tạo Moodboard',
        description_en: 'Generate a cohesive moodboard from a central theme, style, color palette, and optional images.',
        description_vi: 'Tạo một moodboard gắn kết từ chủ đề trung tâm, phong cách, bảng màu và các ảnh tùy chọn.',
        upload_type: 'multiple',
        controls: [
            { id: 'prompt', type: 'prompt', label_en: 'Central Theme', label_vi: 'Chủ đề Trung tâm', defaultValue: { en: 'Modern Vietnamese architecture with natural materials', vi: 'Kiến trúc Việt Nam hiện đại với vật liệu tự nhiên' }, group: 'concept' },
            NEGATIVE_PROMPT_CONTROL,
            {
                id: 'style',
                type: 'select',
                label_en: 'Overall Style',
                label_vi: 'Phong cách Tổng thể',
                options: [
                    { value: 'minimalist', label_en: 'Minimalist', label_vi: 'Tối giản' },
                    { value: 'brutalist', label_en: 'Brutalist', label_vi: 'Thô mộc' },
                    { value: 'indochine', label_en: 'Indochine', label_vi: 'Đông Dương' },
                    { value: 'scandinavian', label_en: 'Scandinavian', label_vi: 'Bắc Âu' },
                    { value: 'bohemian', label_en: 'Bohemian', label_vi: 'Bohemian' },
                    { value: 'futuristic', label_en: 'Futuristic', label_vi: 'Tương lai' },
                ],
                defaultValue: 'minimalist',
                group: 'style'
            },
            { id: 'color_palette', type: 'prompt', label_en: 'Color Palette Description', label_vi: 'Mô tả Bảng màu', defaultValue: { en: 'warm earth tones, terracotta, beige, cream, and dark wood accents', vi: 'tông màu đất ấm, màu đất nung, màu be, màu kem, và các điểm nhấn gỗ tối màu' }, group: 'style' },
            REFERENCE_IMAGES_CONTROL,
            {
                id: 'num_images', type: 'select', label_en: 'Number of Images', label_vi: 'Số lượng Ảnh',
                options: [
                    { value: '4', label_en: '4 Images', label_vi: '4 Ảnh' },
                    { value: '6', label_en: '6 Images', label_vi: '6 Ảnh' },
                    { value: '9', label_en: '9 Images', label_vi: '9 Ảnh' },
                ],
                defaultValue: '6',
                group: 'output'
            },
            {
                id: 'layout', type: 'select', label_en: 'Layout Style', label_vi: 'Bố cục',
                options: [
                    { value: 'clean grid', label_en: 'Clean Grid', label_vi: 'Lưới Gọn gàng' },
                    { value: 'overlapping collage', label_en: 'Collage', label_vi: 'Collage' },
                    { value: 'structured pinboard', label_en: 'Pinboard', label_vi: 'Bảng ghim' },
                ],
                defaultValue: 'clean grid',
                group: 'output'
            },
            ASPECT_RATIO_CONTROL,
            OUTPUT_FORMAT_CONTROL,
        ]
    },
    {
        id: 'layout-generator',
        name_en: 'Page Layout',
        name_vi: 'Dàn trang',
        description_en: 'Arrange up to 12 images, a logo, and text into a professional presentation board. Customize layout styles, colors, and content to create the perfect look.',
        description_vi: 'Sắp xếp tối đa 12 hình ảnh, logo và văn bản thành một bảng trình bày chuyên nghiệp. Tùy chỉnh phong cách bố cục, màu sắc và nội dung để tạo ra giao diện hoàn hảo.',
        upload_type: 'multiple',
        controls: [
            { id: 'prompt', type: 'prompt', label_en: 'Overall Theme & Style Notes', label_vi: 'Ghi chú Chủ đề & Phong cách', defaultValue: { en: 'A professional presentation for a modern architectural project', vi: 'Một bài trình bày chuyên nghiệp cho dự án kiến trúc hiện đại' }, group: 'concept' },
            { id: 'logo_image', type: 'single-image-upload', label_en: 'Client/User Logo', label_vi: 'Logo Khách hàng/Người dùng', defaultValue: null, group: 'concept' },
            { id: 'project_title', type: 'textarea', label_en: 'Project Title', label_vi: 'Tên Dự án', defaultValue: { en: 'The Riverside Villa', vi: 'Biệt thự Ven sông' }, group: 'concept' },
            { id: 'main_description', type: 'textarea', label_en: 'Main Description / Project Info', label_vi: 'Mô tả chính / Thông tin Dự án', defaultValue: { en: 'A stunning architectural concept that blends modernism with natural elements, creating a serene and luxurious living space.', vi: 'Một ý tưởng kiến trúc tuyệt đẹp hòa quyện giữa chủ nghĩa hiện đại và các yếu tố tự nhiên, tạo nên một không gian sống thanh bình và sang trọng.' }, group: 'concept' },
            { id: 'footer_text', type: 'textarea', label_en: 'Footer / Contact Info', label_vi: 'Chân trang / Thông tin Liên hệ', defaultValue: { en: 'DMP. AI Dev | minhphu1509@gmail.com | +84 766771509', vi: 'DMP. AI Dev | minhphu1509@gmail.com | +84 766771509' }, group: 'concept' },
            {
                id: 'layout_style', type: 'select', label_en: 'Layout Style', label_vi: 'Phong cách Dàn trang',
                options: [
                    { value: 'clean_grid', label_en: 'Clean Grid', label_vi: 'Lưới Gọn gàng' },
                    { value: 'magazine_spread', label_en: 'Magazine Spread', label_vi: 'Trang tạp chí' },
                    { value: 'dynamic_collage', label_en: 'Dynamic Collage', label_vi: 'Collage Động' },
                    { value: 'minimalist_pinboard', label_en: 'Minimalist Pinboard', label_vi: 'Bảng ghim Tối giản' },
                    { value: 'architectural_presentation', label_en: 'Architectural Presentation', label_vi: 'Trình bày Kiến trúc' },
                ],
                defaultValue: 'architectural_presentation', group: 'style'
            },
            { id: 'background_color', type: 'color', label_en: 'Background Color', label_vi: 'Màu nền', defaultValue: '#171717', group: 'style' },
            { id: 'text_color', type: 'color', label_en: 'Text Color', label_vi: 'Màu chữ', defaultValue: '#E5E5E5', group: 'style' },
            { id: 'num_images', type: 'slider', label_en: 'Number of Images (Max 12)', label_vi: 'Số lượng ảnh (Tối đa 12)', min: 1, max: 12, step: 1, defaultValue: 4, group: 'parameters' },
            ASPECT_RATIO_CONTROL,
            OUTPUT_FORMAT_CONTROL,
        ]
    },
    {
        id: 'image-prompt',
        name_en: 'Creative Mixer',
        name_vi: 'Hoà trộn Sáng tạo',
        description_en: 'Blend concepts from multiple images and text. Selectively transfer composition, color, style, or subjects to create unique new visuals.',
        description_vi: 'Hoà trộn ý tưởng từ nhiều hình ảnh và văn bản. Chuyển giao có chọn lọc bố cục, màu sắc, phong cách hoặc chủ thể để tạo ra hình ảnh mới độc đáo.',
        upload_type: 'multiple',
        controls: [
            { 
                id: 'prompt', 
                type: 'prompt', 
                label_en: 'Describe the final image', 
                label_vi: 'Mô tả hình ảnh cuối cùng', 
                defaultValue: { en: 'A surreal landscape combining elements from the reference images, photorealistic', vi: 'Một khung cảnh siêu thực kết hợp các yếu tố từ các ảnh tham chiếu, chân thực' },
                group: 'concept'
            },
            NEGATIVE_PROMPT_CONTROL,
            REFERENCE_IMAGES_CONTROL,
            {
                id: 'style_components',
                type: 'architectural-lock', // Re-using this type for a generic toggle group
                label_en: 'Transfer from Image(s)',
                label_vi: 'Chuyển giao từ Ảnh',
                defaultValue: { composition: true, color_palette: true, style: true, subject_matter: false },
                lockOptions: STYLE_COMPONENTS_LOCKS,
                group: 'parameters'
            },
            { 
                id: 'influence_strength', 
                type: 'slider', 
                label_en: 'Image Influence', 
                label_vi: 'Mức độ ảnh hưởng Ảnh', 
                min: 1, max: 3, step: 1, defaultValue: 2,
                group: 'parameters' 
            },
            CONTEXT_LOCK_CONTROL,
            IMAGE_QUALITY_CONTROL,
            ASPECT_RATIO_CONTROL,
            OUTPUT_FORMAT_CONTROL,
            ANGLE_CONTROL
        ]
    },
    {
        id: 'image-variation',
        name_en: 'Creative Variation',
        name_vi: 'Biến thể Sáng tạo',
        description_en: 'Generate creative variations of an input image, exploring different styles while keeping the core subject.',
        description_vi: 'Tạo các biến thể sáng tạo từ một ảnh đầu vào, khám phá các phong cách khác nhau trong khi vẫn giữ lại chủ thể cốt lõi.',
        upload_type: 'single',
        controls: [
            { 
                id: 'prompt', 
                type: 'prompt', 
                label_en: 'Variation Guide (Optional)', 
                label_vi: 'Hướng dẫn Biến thể (Tùy chọn)', 
                defaultValue: { en: 'A creative variation of this image, exploring different artistic interpretations.', vi: 'Tạo một biến thể sáng tạo của hình ảnh này, khám phá các cách diễn giải nghệ thuật khác nhau.' },
                group: 'concept'
            },
            NEGATIVE_PROMPT_CONTROL,
            { 
                id: 'variation_strength', 
                type: 'slider', 
                label_en: 'Variation Strength', 
                label_vi: 'Mức độ Biến thể', 
                min: 1, max: 3, step: 1, defaultValue: 2,
                group: 'parameters' 
            },
            CONTEXT_LOCK_CONTROL,
            IMAGE_QUALITY_CONTROL,
            ASPECT_RATIO_CONTROL,
            OUTPUT_FORMAT_CONTROL,
            ANGLE_CONTROL
        ]
    },
    {
        id: 'video-script-generator',
        name_en: 'AI Scriptwriter',
        name_vi: 'AI Kịch bản gia',
        description_en: 'Generate multiple creative video script ideas from a prompt or images.',
        description_vi: 'Tạo nhiều ý tưởng kịch bản video sáng tạo từ một mô tả hoặc hình ảnh.',
        upload_type: 'multiple',
        controls: [
            { id: 'prompt', type: 'prompt', label_en: 'Core Idea', label_vi: 'Ý tưởng chính', defaultValue: { en: 'a cat exploring a futuristic city', vi: 'một con mèo khám phá thành phố tương lai' }, group: 'concept' },
            REFERENCE_IMAGES_CONTROL,
            { 
                id: 'num_suggestions', 
                type: 'slider', 
                label_en: 'Number of Scripts', 
                label_vi: 'Số lượng Kịch bản', 
                min: 1, max: 5, step: 1, defaultValue: 3, 
                group: 'parameters' 
            },
        ]
    },
    {
        id: 'text-to-video',
        name_en: 'Text to Video',
        name_vi: 'Văn bản thành Video',
        description_en: 'Generate a high-quality video from a text description.',
        description_vi: 'Tạo video chất lượng cao từ mô tả văn bản.',
        upload_type: 'none',
        controls: [
            { id: 'prompt', type: 'prompt', label_en: 'Prompt', label_vi: 'Mô tả', defaultValue: { en: 'A neon hologram of a cat driving a sports car at top speed, cinematic.', vi: 'Hình ảnh hologram neon của một con mèo lái ô tô thể thao ở tốc độ tối đa, phong cách điện ảnh.' }, group: 'concept' },
            {
                id: 'video_quality',
                type: 'select',
                label_en: 'Video Quality',
                label_vi: 'Chất lượng Video',
                defaultValue: '1080p',
                options: [
                    { value: '720p', label_en: 'Standard (720p)', label_vi: 'Tiêu chuẩn (720p)' },
                    { value: '1080p', label_en: 'High (1080p)', label_vi: 'Cao (1080p)' },
                ],
                group: 'output',
            },
            {
                id: 'video_aspect_ratio',
                type: 'select',
                label_en: 'Aspect Ratio',
                label_vi: 'Tỷ lệ khung hình',
                defaultValue: '16:9',
                options: [
                    { value: '16:9', label_en: 'Landscape (16:9)', label_vi: 'Ngang (16:9)' },
                    { value: '9:16', label_en: 'Portrait (9:16)', label_vi: 'Dọc (9:16)' },
                ],
                group: 'output',
            },
            {
                id: 'video_codec',
                type: 'select',
                label_en: 'Codec',
                label_vi: 'Codec',
                defaultValue: 'h264',
                options: [
                    { value: 'h264', label_en: 'H.264 (MP4)', label_vi: 'H.264 (MP4)' },
                ],
                group: 'output',
            }
        ]
    },
    {
        id: 'image-to-video',
        name_en: 'Image to Video',
        name_vi: 'Ảnh thành Video',
        description_en: 'Animate a static image based on a text prompt.',
        description_vi: 'Làm sinh động một hình ảnh tĩnh dựa trên mô tả văn bản.',
        upload_type: 'single',
        controls: [
            { id: 'prompt', type: 'prompt', label_en: 'Animation Prompt', label_vi: 'Mô tả chuyển động', defaultValue: { en: 'make the clouds in the sky move slowly, cinematic.', vi: 'làm cho những đám mây trên bầu trời di chuyển chậm, phong cách điện ảnh.' }, group: 'concept' },
            {
                id: 'video_quality',
                type: 'select',
                label_en: 'Video Quality',
                label_vi: 'Chất lượng Video',
                defaultValue: '1080p',
                options: [
                    { value: '720p', label_en: 'Standard (720p)', label_vi: 'Tiêu chuẩn (720p)' },
                    { value: '1080p', label_en: 'High (1080p)', label_vi: 'Cao (1080p)' },
                ],
                group: 'output',
            },
            {
                id: 'video_aspect_ratio',
                type: 'select',
                label_en: 'Aspect Ratio',
                label_vi: 'Tỷ lệ khung hình',
                defaultValue: '16:9',
                options: [
                    { value: '16:9', label_en: 'Landscape (16:9)', label_vi: 'Ngang (16:9)' },
                    { value: '9:16', label_en: 'Portrait (9:16)', label_vi: 'Dọc (9:16)' },
                ],
                group: 'output',
            },
            {
                id: 'video_codec',
                type: 'select',
                label_en: 'Codec',
                label_vi: 'Codec',
                defaultValue: 'h264',
                options: [
                    { value: 'h264', label_en: 'H.264 (MP4)', label_vi: 'H.264 (MP4)' },
                ],
                group: 'output',
            }
        ]
    },
    {
        id: 'architectural-movie',
        name_en: 'Architectural Movie',
        name_vi: 'Phim Kiến trúc',
        description_en: 'Create cinematic architectural videos by defining a sequence of camera keyframes.',
        description_vi: 'Tạo các video kiến trúc điện ảnh bằng cách xác định một chuỗi các khung hình camera chính.',
        upload_type: 'single',
        controls: [
            { id: 'prompt', type: 'prompt', label_en: 'Core Subject & Style', label_vi: 'Chủ thể & Phong cách chính', defaultValue: { en: 'a photorealistic modern villa on a cliffside overlooking the ocean', vi: 'một biệt thự hiện đại chân thực trên vách đá nhìn ra đại dương' }, group: 'concept' },
            REFERENCE_IMAGES_CONTROL,
            { id: 'keyframe-editor', type: 'keyframe-editor', label_en: 'Keyframe Editor', label_vi: 'Trình chỉnh sửa Keyframe', defaultValue: [], group: 'parameters' },
            {
                id: 'video_quality',
                type: 'select',
                label_en: 'Video Quality',
                label_vi: 'Chất lượng Video',
                defaultValue: '1080p',
                options: [
                    { value: '720p', label_en: 'Standard (720p)', label_vi: 'Tiêu chuẩn (720p)' },
                    { value: '1080p', label_en: 'High (1080p)', label_vi: 'Cao (1080p)' },
                ],
                group: 'output',
            },
            {
                id: 'video_aspect_ratio',
                type: 'select',
                label_en: 'Aspect Ratio',
                label_vi: 'Tỷ lệ khung hình',
                defaultValue: '16:9',
                options: [
                    { value: '16:9', label_en: 'Landscape (16:9)', label_vi: 'Ngang (16:9)' },
                    { value: '9:16', label_en: 'Portrait (9:16)', label_vi: 'Dọc (9:16)' },
                ],
                group: 'output',
            }
        ]
    },
    {
        id: '360-photo-tour',
        name_en: '360 Photo Tour',
        name_vi: 'Tham quan ảo 360',
        description_en: 'Upload a series of 360 panoramic images to create an interactive virtual tour.',
        description_vi: 'Tải lên một chuỗi ảnh panorama 360 để tạo một chuyến tham quan ảo tương tác.',
        upload_type: 'none',
        controls: [
            {
                id: 'tour_images',
                type: 'photo-tour-upload',
                label_en: 'Upload 360° Images',
                label_vi: 'Tải ảnh 360°',
                defaultValue: [],
                group: 'concept'
            },
        ]
    },
    {
        id: 'freehand-sketch',
        name_en: 'Freehand Sketch',
        name_vi: 'Phác thảo Tự do',
        description_en: 'Create detailed sketches with advanced drawing tools. Use your creations as a base for AI generation.',
        description_vi: 'Tạo bản phác thảo chi tiết với các công cụ vẽ nâng cao. Sử dụng tác phẩm của bạn làm nền tảng cho việc tạo hình bằng AI.',
        upload_type: 'none',
        controls: [
            {
                id: 'prompt',
                type: 'prompt',
                label_en: 'Sketch Prompt (Optional)',
                label_vi: 'Mô tả Phác thảo (Tùy chọn)',
                defaultValue: { en: 'A perspective sketch of a modern villa', vi: 'Phác thảo phối cảnh biệt thự hiện đại' },
                group: 'concept'
            },
            {
                id: 'sketch_style',
                type: 'select',
                label_en: 'Sketch Style',
                label_vi: 'Phong cách Phác thảo',
                options: [
                    { value: 'pencil', label_en: 'Pencil Sketch', label_vi: 'Chì' },
                    { value: 'ink', label_en: 'Ink Outline', label_vi: 'Mực' },
                    { value: 'blueprint', label_en: 'Blueprint', label_vi: 'Bản vẽ kỹ thuật' },
                    { value: 'marker', label_en: 'Marker Sketch', label_vi: 'Bút dạ' }
                ],
                defaultValue: 'pencil',
                group: 'style'
            }
        ],
    },
    {
        id: 'sketch-to-image',
        name_en: 'Generate images from sketches',
        name_vi: 'Tạo ảnh từ bản vẽ phác thảo',
        description_en: 'Transform one or more hand drawings into detailed images. Upload multiple reference images for style and material guidance to enhance the AI\'s interpretation.',
        description_vi: 'Biến một hoặc nhiều bản vẽ tay của bạn thành hình ảnh chi tiết. Tải lên nhiều ảnh tham chiếu để hướng dẫn về phong cách và vật liệu, nâng cao khả năng diễn giải của AI.',
        upload_type: 'multiple',
        controls: [
            { 
                id: 'prompt', 
                type: 'prompt', 
                label_en: 'Core Concept & Style', 
                label_vi: 'Ý tưởng & Phong cách', 
                defaultValue: { en: 'a modern wooden cabin in a snowy forest, photorealistic', vi: 'một cabin gỗ hiện đại trong rừng tuyết, chân thực' }, 
                group: 'concept'
            },
            NEGATIVE_PROMPT_CONTROL,
            REFERENCE_IMAGES_CONTROL,
            { 
                id: 'style', 
                type: 'select', 
                label_en: 'Architectural Style', 
                label_vi: 'Phong cách kiến trúc', 
                options: [
                    ...COMMON_EXTERIOR_ARCHITECTURAL_STYLES,
                    { value: 'fantasy', label_en: 'Fantasy', label_vi: 'Kỳ ảo' },
                ], 
                defaultValue: 'modern', 
                group: 'style'
            },
            DETAIL_LEVEL_CONTROL,
            CONTEXT_LOCK_CONTROL,
            IMAGE_QUALITY_CONTROL,
            ASPECT_RATIO_CONTROL,
            OUTPUT_FORMAT_CONTROL,
            ANGLE_CONTROL
        ]
    },
    {
        id: 'site-analysis',
        name_en: 'Site Analysis',
        name_vi: 'Phân tích Địa điểm',
        description_en: 'Perform a comprehensive site analysis including climate, geology, transport, and local culture.',
        description_vi: 'Thực hiện phân tích địa điểm toàn diện bao gồm khí hậu, địa chất, giao thông và văn hóa địa phương.',
        upload_type: 'none',
        controls: [
            { id: 'location', type: 'location-picker', label_en: 'Location', label_vi: 'Vị trí', defaultValue: null, group: 'context' }
        ],
    },
    {
        id: 'site-design',
        name_en: 'Site-Specific Design',
        name_vi: 'Thiết kế trên Vị trí',
        description_en: 'Upload one or more maps or site photos, select an area, and generate a design in that specific location.',
        description_vi: 'Tải lên một hoặc nhiều bản đồ hoặc ảnh khu đất, chọn một khu vực và tạo thiết kế tại vị trí cụ thể đó.',
        upload_type: 'multiple',
        controls: [
            { id: 'prompt', type: 'prompt', label_en: 'Design Prompt', label_vi: 'Mô tả Thiết kế', defaultValue: { en: 'a 60-story office building in the style of Tadao Ando, hyper-modern urban context', vi: 'một tòa nhà văn phòng 60 tầng theo phong cách của Tadao Ando, bối cảnh đô thị siêu hiện đại' }, group: 'concept' },
            NEGATIVE_PROMPT_CONTROL,
            { id: 'masking-tool', type: 'masking-tool', label_en: 'Selection Tool', label_vi: 'Công cụ Chọn vùng', defaultValue: 'rectangle', group: 'parameters' },
            { 
                id: 'style', 
                type: 'select', 
                label_en: 'Architectural Style', 
                label_vi: 'Phong cách kiến trúc', 
                options: COMMON_EXTERIOR_ARCHITECTURAL_STYLES,
                defaultValue: 'modern',
                group: 'style',
            },
            REFERENCE_IMAGES_CONTROL,
            CONTEXT_LOCK_CONTROL,
            IMAGE_QUALITY_CONTROL,
            ASPECT_RATIO_CONTROL,
            OUTPUT_FORMAT_CONTROL,
            ANGLE_CONTROL
        ]
    },
    {
        id: 'cava-mix',
        name_en: 'Creative Composite (Cava Mix)',
        name_vi: 'Hoà trộn Tổng hợp (Cava Mix)',
        description_en: 'Combine elements from two images. Use a prompt to describe what to take from the second image and where to put it in the first.',
        description_vi: 'Kết hợp các yếu tố từ hai hình ảnh. Dùng mô tả để chỉ định lấy gì từ ảnh thứ hai và đặt vào đâu trong ảnh thứ nhất.',
        upload_type: 'none',
        controls: [
            { id: 'cava_base_image', type: 'single-image-upload', label_en: 'Base Image (The Scene)', label_vi: 'Ảnh Nền (Bối cảnh)', defaultValue: null, group: 'concept' },
            { id: 'cava_element_image', type: 'single-image-upload', label_en: 'Element Source Image', label_vi: 'Ảnh Nguồn (Yếu tố)', defaultValue: null, group: 'concept' },
            { id: 'prompt', type: 'prompt', label_en: 'Compositing Instruction', label_vi: 'Hướng dẫn Hoà trộn', defaultValue: { en: 'Take the bed from the Element Source Image and replace the bed in the Base Image with it.', vi: 'Lấy chiếc giường từ Ảnh Nguồn và thay thế chiếc giường trong Ảnh Nền bằng nó.' }, group: 'concept' },
            NEGATIVE_PROMPT_CONTROL,
            OUTPUT_FORMAT_CONTROL,
        ]
    },
    {
        id: '2d-to-3d-perspective',
        name_en: '2D to 3D Perspective',
        name_vi: 'Phối cảnh 3D từ 2D',
        description_en: 'Generate a photorealistic 3D perspective from a 2D plan or elevation.',
        description_vi: 'Tạo phối cảnh 3D chân thực từ bản vẽ mặt bằng hoặc mặt đứng 2D.',
        upload_type: 'multiple',
        controls: [
            { id: 'prompt', type: 'prompt', label_en: 'Core Concept', label_vi: 'Ý tưởng chính', defaultValue: { en: 'a modern sustainable villa with large glass windows', vi: 'một biệt thự bền vững hiện đại với cửa sổ kính lớn' }, group: 'concept' },
            NEGATIVE_PROMPT_CONTROL,
            {
              id: 'floor_plan_uploads',
              type: 'floor-plan-uploads',
              label_en: 'Floor Plan Images',
              label_vi: 'Ảnh Mặt bằng Tầng',
              defaultValue: {},
              group: 'concept'
            },
            { id: 'num_floors', type: 'slider', label_en: 'Number of Floors', label_vi: 'Số tầng', min: 1, max: 50, step: 1, defaultValue: 3, group: 'concept' },
            { 
                id: 'has_basement', type: 'select', label_en: 'Basement', label_vi: 'Tầng hầm', 
                options: [
                    { value: 'no', label_en: 'No', label_vi: 'Không' },
                    { value: 'yes', label_en: 'Yes', label_vi: 'Có' },
                ],
                defaultValue: 'no', group: 'concept'
            },
            { 
                id: 'has_rooftop_terrace', type: 'select', label_en: 'Rooftop Terrace', label_vi: 'Sân thượng',
                options: [
                    { value: 'no', label_en: 'No', label_vi: 'Không' },
                    { value: 'yes', label_en: 'Yes, with terrace/garden', label_vi: 'Có sân thượng/vườn' },
                ],
                defaultValue: 'no', group: 'concept'
            },
            {
                id: 'architectural_style', type: 'select', label_en: 'Architectural Style', label_vi: 'Phong cách Kiến trúc',
                options: COMMON_EXTERIOR_ARCHITECTURAL_STYLES,
                defaultValue: 'modern', group: 'style'
            },
            {
                id: 'roof_type', type: 'select', label_en: 'Roof Type', label_vi: 'Loại mái',
                options: [
                    { value: 'barrel_roof', label_en: 'Barrel Roof', label_vi: 'Mái vòm thùng' },
                    { value: 'bonnet_roof', label_en: 'Bonnet Roof', label_vi: 'Mái bonnet' },
                    { value: 'butterfly_roof', label_en: 'Butterfly Roof', label_vi: 'Mái cánh bướm' },
                    { value: 'curved_roof', label_en: 'Curved Roof', label_vi: 'Mái cong' },
                    { value: 'dome_roof', label_en: 'Dome Roof', label_vi: 'Mái vòm' },
                    { value: 'flat_roof', label_en: 'Flat Roof', label_vi: 'Mái bằng' },
                    { value: 'gable_roof', label_en: 'Gable Roof', label_vi: 'Mái dốc hai phía' },
                    { value: 'gambrel_roof', label_en: 'Gambrel Roof', label_vi: 'Mái gambrel' },
                    { value: 'green_roof', label_en: 'Green Roof', label_vi: 'Mái xanh' },
                    { value: 'hipped_roof', label_en: 'Hipped Roof', label_vi: 'Mái bánh ú' },
                    { value: 'jerkinhead_roof', label_en: 'Jerkinhead Roof', label_vi: 'Mái jerkinhead' },
                    { value: 'mansard_roof', label_en: 'Mansard Roof', label_vi: 'Mái mansard' },
                    { value: 'monitor_roof', label_en: 'Monitor Roof', label_vi: 'Mái monitor' },
                    { value: 'pyramid_roof', label_en: 'Pyramid Roof', label_vi: 'Mái chóp' },
                    { value: 'saltbox_roof', label_en: 'Saltbox Roof', label_vi: 'Mái saltbox' },
                    { value: 'saw_tooth_roof', label_en: 'Saw-tooth Roof', label_vi: 'Mái răng cưa' },
                    { value: 'shed_roof', label_en: 'Shed Roof', label_vi: 'Mái dốc một phía' },
                    { value: 'skillion_roof', label_en: 'Skillion Roof', label_vi: 'Mái skillion' },
                ],
                defaultValue: 'flat_roof', group: 'style'
            },
            {
                id: 'primary_materials', type: 'select', label_en: 'Primary Materials', label_vi: 'Vật liệu chủ đạo',
                options: COMMON_PRIMARY_MATERIALS.slice(0, 3),
                defaultValue: 'concrete_and_steel', group: 'style'
            },
            {
                id: 'environmental_context', type: 'select', label_en: 'Environment', label_vi: 'Bối cảnh',
                options: [
                    { value: 'dense_urban', label_en: 'Dense Urban', label_vi: 'Đô thị sầm uất' },
                    { value: 'suburban', label_en: 'Suburban', label_vi: 'Ngoại ô' },
                    { value: 'coastal_waterfront', label_en: 'Coastal / Waterfront', label_vi: 'Ven biển / Sông nước' },
                    { value: 'mountain_forest', label_en: 'Mountain / Forest', label_vi: 'Đồi núi / Rừng' },
                ],
                defaultValue: 'suburban', group: 'context'
            },
            { 
                id: 'camera_height', 
                type: 'slider', 
                label_en: 'Camera Height (m)', 
                label_vi: 'Chiều cao Camera (m)', 
                min: 1, 
                max: 50, 
                step: 1, 
                defaultValue: 2, 
                group: 'parameters' 
            },
            { 
                id: 'focal_length', 
                type: 'slider', 
                label_en: 'Focal Length (mm)', 
                label_vi: 'Tiêu cự (mm)', 
                min: 16, 
                max: 100, 
                step: 1, 
                defaultValue: 35, 
                group: 'parameters' 
            },
            { 
                id: 'aperture', 
                type: 'slider', 
                label_en: 'Aperture (f-stop)', 
                label_vi: 'Khẩu độ (f-stop)', 
                min: 1.4, 
                max: 16, 
                step: 0.1, 
                defaultValue: 5.6, 
                group: 'parameters' 
            },
            REFERENCE_IMAGES_CONTROL,
            {
                id: 'architectural_locks',
                type: 'architectural-lock',
                label_en: 'Architectural Locks',
                label_vi: 'Khóa Kiến trúc',
                defaultValue: {},
                lockOptions: COMMON_ARCHITECTURAL_LOCKS,
                group: 'constraints'
            },
            CONTEXT_LOCK_CONTROL,
            IMAGE_QUALITY_CONTROL,
            ASPECT_RATIO_CONTROL,
            OUTPUT_FORMAT_CONTROL,
            ANGLE_CONTROL
        ]
    },
    {
        id: 'model-to-photoreal',
        name_en: '3D Model to Photoreal',
        name_vi: 'Mô hình 3D sang Ảnh thực',
        description_en: 'Render photorealistic images from screenshots of your untextured 3D models.',
        description_vi: 'Diễn họa ảnh quang chuẩn từ ảnh chụp màn hình mô hình 3D chưa có vật liệu của bạn.',
        upload_type: 'single',
        controls: [
            { 
                id: 'prompt', 
                type: 'prompt', 
                label_en: 'Rendering Prompt', 
                label_vi: 'Mô tả Diễn họa', 
                defaultValue: { 
                    en: 'A photorealistic render of this model. Materials: raw concrete and dark wood panels. Lighting: dramatic afternoon sun with long shadows. Environment: set in a misty pine forest in Da Lat, Vietnam.', 
                    vi: 'Một bản render quang chuẩn của mô hình này. Vật liệu: bê tông thô và các tấm gỗ tối màu. Ánh sáng: nắng chiều kịch tính với bóng đổ dài. Bối cảnh: đặt trong một khu rừng thông mờ sương ở Đà Lạt, Việt Nam.' 
                }, 
                group: 'concept'
            },
            NEGATIVE_PROMPT_CONTROL,
            {
                id: 'architectural_style',
                type: 'select',
                label_en: 'Architectural Style',
                label_vi: 'Phong cách Kiến trúc',
                options: COMMON_EXTERIOR_ARCHITECTURAL_STYLES,
                defaultValue: 'modern',
                group: 'style'
            },
            {
                id: 'primary_materials', type: 'select', label_en: 'Primary Materials', label_vi: 'Vật liệu chủ đạo',
                options: COMMON_PRIMARY_MATERIALS,
                defaultValue: 'concrete_and_steel', group: 'style'
            },
            DETAIL_LEVEL_CONTROL,
            REFERENCE_IMAGES_CONTROL,
            CONTEXT_LOCK_CONTROL,
            IMAGE_QUALITY_CONTROL,
            ASPECT_RATIO_CONTROL,
            OUTPUT_FORMAT_CONTROL,
            ANGLE_CONTROL
        ]
    },
    {
        id: 'layout-planner',
        name_en: 'AI Layout Planner',
        name_vi: 'Trợ lý Bố cục AI',
        description_en: 'Generate 2D layouts from text. Design residential floor plans, urban master plans, landscape concepts, or traffic flows. Use reference images to guide the style.',
        description_vi: 'Tạo bố cục 2D từ văn bản. Thiết kế mặt bằng nhà ở, quy hoạch tổng thể đô thị, ý tưởng cảnh quan, hoặc luồng giao thông. Sử dụng ảnh tham chiếu để định hướng phong cách.',
        upload_type: 'multiple',
        controls: [
            {
                id: 'project_type',
                type: 'select',
                label_en: 'Layout Type',
                label_vi: 'Loại Bố cục',
                defaultValue: 'residential_floor_plan',
                group: 'concept',
                options: [
                    { value: 'residential_floor_plan', label_en: 'Residential Floor Plan', label_vi: 'Mặt bằng Nhà ở' },
                    { value: 'urban_master_plan', label_en: 'Urban Master Plan', label_vi: 'Quy hoạch Tổng thể Đô thị' },
                    { value: 'landscape_design', label_en: 'Landscape Design', label_vi: 'Thiết kế Cảnh quan' },
                    { value: 'traffic_layout', label_en: 'Traffic Flow Layout', label_vi: 'Sơ đồ Giao thông' },
                ]
            },
            { 
                id: 'prompt', 
                type: 'prompt', 
                label_en: 'Layout Requirements', 
                label_vi: 'Yêu cầu Bố cục', 
                defaultValue: { 
                    en: 'Design a 100m² apartment with 2 bedrooms, open-plan kitchen and living room, large balcony, and prioritizing natural light.', 
                    vi: 'Thiết kế căn hộ 100m², 2 phòng ngủ, bếp-khách liên thông, có ban công rộng, ưu tiên ánh sáng tự nhiên.'
                }, 
                group: 'concept'
            },
            REFERENCE_IMAGES_CONTROL,
            NEGATIVE_PROMPT_CONTROL,
            { 
                id: 'area', 
                type: 'slider', 
                label_en: 'Total Area (m²) - for Residential', 
                label_vi: 'Tổng diện tích (m²) - cho Nhà ở', 
                min: 20, max: 1000, step: 5, defaultValue: 100, 
                group: 'constraints'
            },
            { 
                id: 'num_bedrooms', 
                type: 'number-stepper', 
                label_en: 'Bedrooms - for Residential', 
                label_vi: 'Số phòng ngủ - cho Nhà ở', 
                min: 0, max: 10, step: 1, defaultValue: 2, 
                group: 'constraints'
            },
            { 
                id: 'num_bathrooms', 
                type: 'number-stepper', 
                label_en: 'Bathrooms - for Residential', 
                label_vi: 'Số phòng tắm - cho Nhà ở', 
                min: 1, max: 10, step: 1, defaultValue: 2, 
                group: 'constraints'
            },
            { 
                id: 'num_variations', 
                type: 'slider', 
                label_en: 'Number of Variations', 
                label_vi: 'Số phương án', 
                min: 1, max: 4, step: 1, defaultValue: 2, 
                group: 'output'
            },
            ASPECT_RATIO_CONTROL,
            OUTPUT_FORMAT_CONTROL,
        ]
    },
    {
        id: 'building-code-checker',
        name_en: 'AI Compliance Check',
        name_vi: 'Kiểm tra Quy chuẩn AI',
        description_en: 'Upload drawings and specify a location to check for compliance with local building codes and standards.',
        description_vi: 'Tải lên bản vẽ và chỉ định địa điểm để kiểm tra sự tuân thủ với các quy chuẩn và tiêu chuẩn xây dựng địa phương.',
        upload_type: 'multiple',
        controls: [
            { 
                id: 'prompt', 
                type: 'prompt', 
                label_en: 'Analysis Focus (Optional)', 
                label_vi: 'Trọng tâm Phân tích (Tùy chọn)', 
                defaultValue: { 
                    en: 'Analyze the provided architectural drawings for compliance with local regulations. Focus on fire safety, accessibility, and minimum room dimensions.', 
                    vi: 'Phân tích các bản vẽ kiến trúc được cung cấp để kiểm tra sự tuân thủ với các quy định địa phương. Tập trung vào an toàn PCCC, khả năng tiếp cận, và kích thước phòng tối thiểu.'
                }, 
                group: 'concept'
            },
            { 
                id: 'location', 
                type: 'location-picker',
                label_en: 'Project Location', 
                label_vi: 'Địa điểm Dự án', 
                defaultValue: null,
                group: 'context'
            },
            {
                id: 'code_system',
                type: 'select',
                label_en: 'Code System',
                label_vi: 'Hệ thống Quy chuẩn',
                defaultValue: 'vietnam',
                options: [
                    { value: 'vietnam', label_en: 'Vietnamese Standards (TCVN/QCVN)', label_vi: 'Quy chuẩn Việt Nam (TCVN/QCVN)' },
                    { value: 'ibc', label_en: 'International Building Code (IBC)', label_vi: 'Quy chuẩn Xây dựng Quốc tế (IBC)' },
                    { value: 'custom', label_en: 'Custom (Specify in Prompt)', label_vi: 'Tùy chỉnh (Ghi trong mô tả)' },
                ],
                group: 'constraints'
            },
            {
                id: 'building_type', 
                type: 'select', 
                label_en: 'Building Type', 
                label_vi: 'Loại Công trình',
                options: COMMON_BUILDING_TYPES,
                defaultValue: 'townhouse', 
                group: 'concept'
            },
        ]
    },
    {
        id: 'cost-estimation',
        name_en: 'Cost Estimation',
        name_vi: 'Lập Dự toán',
        description_en: 'Use an AI agent to calculate quantities and estimate project costs from drawings.',
        description_vi: 'Sử dụng AI để tính toán khối lượng và đưa ra dự toán chi phí từ bản vẽ.',
        upload_type: 'multiple',
        controls: [
            { 
                id: 'prompt', 
                type: 'prompt', 
                label_en: 'Project Scope & Requirements', 
                label_vi: 'Phạm vi & Yêu cầu Dự án', 
                defaultValue: { 
                    en: 'Provide a preliminary cost estimate for this project. Include breakdowns for foundation, structure, facade, finishing, MEP, interior, and landscape. Assume mid-range materials.', 
                    vi: 'Lập khái toán chi phí cho dự án này. Bao gồm phân tích chi phí cho móng, kết cấu, mặt đứng, hoàn thiện, MEP, nội thất và cảnh quan. Giả định vật liệu hoàn thiện ở mức trung bình.' 
                }, 
                group: 'concept'
            },
            {
                id: 'project_type',
                type: 'select',
                label_en: 'Project Type',
                label_vi: 'Loại Công trình',
                options: COMMON_BUILDING_TYPES,
                defaultValue: 'townhouse',
                group: 'concept'
            },
            {
                id: 'floor_areas',
                type: 'floor-area-editor',
                label_en: 'Floor & Roof Areas',
                label_vi: 'Diện tích Sàn & Mái',
                defaultValue: {
                    numFloors: 3,
                    floorDetails: [{ area: 150 }, { area: 150 }, { area: 120 }],
                    roofArea: 120,
                    terraceArea: 20
                },
                group: 'concept'
            },
            {
                id: 'location_context',
                type: 'prompt',
                label_en: 'Project Location (for cost basis)',
                label_vi: 'Địa điểm Dự án (để tính đơn giá)',
                defaultValue: { en: 'Ho Chi Minh City, Vietnam', vi: 'Thành phố Hồ Chí Minh, Việt Nam' },
                group: 'context'
            },
            {
                id: 'quality_level',
                type: 'select',
                label_en: 'Material Quality Level',
                label_vi: 'Cấp độ Chất lượng Vật liệu',
                options: [
                    { value: 'budget', label_en: 'Budget / Basic', label_vi: 'Tiết kiệm / Cơ bản' },
                    { value: 'mid-range', label_en: 'Mid-Range / Standard', label_vi: 'Trung bình / Tiêu chuẩn' },
                    { value: 'high-end', label_en: 'High-End / Luxury', label_vi: 'Cao cấp / Sang trọng' },
                ],
                defaultValue: 'mid-range',
                group: 'parameters'
            },
            {
                id: 'currency',
                type: 'select',
                label_en: 'Currency',
                label_vi: 'Đơn vị Tiền tệ',
                options: [
                    { value: 'VND', label_en: 'Vietnamese Dong (VND)', label_vi: 'Việt Nam Đồng (VND)' },
                    { value: 'USD', label_en: 'US Dollar (USD)', label_vi: 'Đô la Mỹ (USD)' },
                ],
                defaultValue: 'VND',
                group: 'output'
            }
        ]
    },
    {
        id: '2d-to-2.5d-render',
        name_en: '2D to 2.5D Render',
        name_vi: 'Diễn họa 2D - 2.5D',
        description_en: 'Add depth, shadow, and texture to one or more 2D drawings for a stylized 2.5D look.',
        description_vi: 'Thêm chiều sâu, bóng đổ và vật liệu cho một hoặc nhiều bản vẽ 2D để tạo hiệu ứng 2.5D.',
        upload_type: 'multiple',
        controls: [
            { id: 'prompt', type: 'prompt', label_en: 'Rendering Notes', label_vi: 'Ghi chú Diễn họa', defaultValue: { en: 'a clean architectural render with soft morning light', vi: 'một bản render kiến trúc sạch sẽ với ánh sáng buổi sáng dịu nhẹ' }, group: 'concept' },
            NEGATIVE_PROMPT_CONTROL,
            REFERENCE_IMAGES_CONTROL,
            {
                id: 'rendering_style', type: 'select', label_en: 'Rendering Style', label_vi: 'Phong cách Diễn họa',
                options: [
                    { value: 'photorealistic', label_en: 'Photorealistic', label_vi: 'Chân thực' },
                    { value: 'watercolor', label_en: 'Watercolor', label_vi: 'Màu nước' },
                    { value: 'sketchy', label_en: 'Sketchy Lines', label_vi: 'Nét phác thảo' },
                    { value: 'technical_blueprint', label_en: 'Technical Blueprint', label_vi: 'Bản vẽ Kỹ thuật' },
                    { value: 'clay_model', label_en: 'Clay Model', label_vi: 'Mô hình Đất sét' },
                ],
                defaultValue: 'photorealistic',
                group: 'style'
            },
            {
                id: 'shadow_direction', type: 'select', label_en: 'Shadow Direction', label_vi: 'Hướng bóng đổ',
                options: [
                    { value: 'top_left', label_en: 'From Top-Left', label_vi: 'Từ trên-trái' },
                    { value: 'top_right', label_en: 'From Top-Right', label_vi: 'Từ trên-phải' },
                    { value: 'bottom_left', label_en: 'From Bottom-Left', label_vi: 'Từ dưới-trái' },
                    { value: 'bottom_right', label_en: 'From Bottom-Right', label_vi: 'Từ dưới-phải' },
                ],
                defaultValue: 'top_right',
                group: 'parameters'
            },
            CONTEXT_LOCK_CONTROL,
            IMAGE_QUALITY_CONTROL,
            ASPECT_RATIO_CONTROL,
            OUTPUT_FORMAT_CONTROL,
            ANGLE_CONTROL
        ]
    },
    {
        id: 'ai-inpainting-editor',
        name_en: 'AI Inpainting Editor',
        name_vi: 'Trình chỉnh sửa Inpainting AI',
        description_en: 'Intelligently add, remove, or replace objects in your image using masking.',
        description_vi: 'Thêm, xóa hoặc thay thế đối tượng trong ảnh của bạn một cách thông minh bằng cách sử dụng mặt nạ.',
        upload_type: 'single',
        controls: [
            {
                id: 'inpainting_mode',
                type: 'select',
                label_en: 'Inpainting Mode',
                label_vi: 'Chế độ Inpainting',
                options: [
                    { value: 'text_to_inpaint', label_en: 'Generate from Text', label_vi: 'Tạo từ Văn bản' },
                    { value: 'generative_fill', label_en: 'Remove & Fill Context', label_vi: 'Xóa & Lấp đầy' },
                    { value: 'reference_inpaint', label_en: 'Generate from Reference', label_vi: 'Tạo từ Tham chiếu' },
                ],
                defaultValue: 'text_to_inpaint',
                group: 'parameters'
            },
            {
                id: 'prompt',
                type: 'prompt',
                label_en: 'Editing Instruction',
                label_vi: 'Hướng dẫn chỉnh sửa',
                defaultValue: { en: 'a majestic bald eagle soaring', vi: 'một con đại bàng hói hùng vĩ đang bay lượn' },
                group: 'concept'
            },
            NEGATIVE_PROMPT_CONTROL,
            {
                id: 'masking-tool',
                type: 'masking-tool',
                label_en: 'Masking Tool',
                label_vi: 'Công cụ mặt nạ',
                defaultValue: 'brush',
                group: 'parameters'
            },
            {
                id: 'image-composite-tool',
                type: 'image-composite-tool',
                label_en: 'Reference Image',
                label_vi: 'Ảnh tham chiếu',
                defaultValue: null,
                group: 'reference_images'
            },
            CONTEXT_LOCK_CONTROL,
            OUTPUT_FORMAT_CONTROL,
        ]
    },
    {
        id: 'ai-smart-photo-edit',
        name_en: 'AI Smart Photo Edit',
        name_vi: 'Chỉnh sửa ảnh thông minh AI',
        description_en: 'Perform powerful, context-aware photo edits using simple text commands and masking.',
        description_vi: 'Thực hiện các chỉnh sửa ảnh mạnh mẽ, nhận biết ngữ cảnh bằng các lệnh văn bản đơn giản và mặt nạ.',
        upload_type: 'single',
        controls: [
            {
                id: 'prompt',
                type: 'prompt',
                label_en: 'Editing Instruction',
                label_vi: 'Hướng dẫn chỉnh sửa',
                defaultValue: { en: 'make the sky look like a dramatic sunset', vi: 'làm cho bầu trời trông giống như một buổi hoàng hôn đầy kịch tính' },
                group: 'concept'
            },
            NEGATIVE_PROMPT_CONTROL,
            {
                id: 'masking-tool',
                type: 'masking-tool',
                label_en: 'Selection Tool (Optional)',
                label_vi: 'Công cụ chọn vùng (Tùy chọn)',
                defaultValue: 'brush',
                group: 'parameters'
            },
            REFERENCE_IMAGES_CONTROL,
            CONTEXT_LOCK_CONTROL,
            OUTPUT_FORMAT_CONTROL,
        ]
    },
    {
        id: 'material-applicator',
        name_en: 'Material Applicator',
        name_vi: 'Áp vật liệu',
        description_en: 'Apply textures or perform edits on a selected area using a material image and a text prompt.',
        description_vi: 'Áp dụng kết cấu hoặc thực hiện chỉnh sửa trên một khu vực đã chọn bằng ảnh vật liệu và mô tả văn bản.',
        upload_type: 'single',
        controls: [
            {
                id: 'prompt',
                type: 'prompt',
                label_en: 'Editing Instruction',
                label_vi: 'Hướng dẫn Chỉnh sửa',
                defaultValue: { en: 'Describe how to apply the material. E.g., "apply to the floor, rotate 45 degrees", "replace the brick wall", "make it look old and weathered".', vi: 'Mô tả cách áp vật liệu. VD: "áp lên sàn nhà, xoay 45 độ", "thay thế bức tường gạch", "làm cho nó trông cũ và phong hóa".' },
                group: 'concept'
            },
            {
                id: 'masking-tool',
                type: 'masking-tool',
                label_en: 'Selection Tool',
                label_vi: 'Công cụ Chọn vùng',
                defaultValue: 'brush',
                group: 'parameters'
            },
            {
                id: 'material_image',
                type: 'single-image-upload',
                label_en: 'Material Image',
                label_vi: 'Ảnh vật liệu',
                defaultValue: null,
                group: 'concept'
            },
        ]
    },
    {
        id: 'watermark-remover',
        name_en: 'Watermark Remover',
        name_vi: 'Xóa Watermark',
        description_en: 'Automatically detect and remove logos, text, and watermarks from any image.',
        description_vi: 'Tự động phát hiện và xóa logo, văn bản, và watermark khỏi bất kỳ hình ảnh nào.',
        upload_type: 'single',
        controls: [
            { 
                id: 'prompt', 
                type: 'prompt', 
                label_en: 'Additional Notes (Optional)', 
                label_vi: 'Ghi chú thêm (Tùy chọn)', 
                defaultValue: { en: 'focus on the logo in the bottom right corner', vi: 'tập trung vào logo ở góc dưới bên phải' }, 
                group: 'concept'
            },
            NEGATIVE_PROMPT_CONTROL,
            { 
                id: 'removal_aggressiveness', 
                type: 'slider', 
                label_en: 'Removal Aggressiveness', 
                label_vi: 'Mức độ xóa', 
                min: 1, max: 3, step: 1, defaultValue: 2, 
                group: 'parameters'
            },
            OUTPUT_FORMAT_CONTROL,
        ]
    },
    {
        id: 'sky-replacement',
        name_en: 'Sky Replacement',
        name_vi: 'Thay thế Bầu trời',
        description_en: 'Automatically detect and replace the sky in any image with a new, AI-generated sky based on your description.',
        description_vi: 'Tự động phát hiện và thay thế bầu trời trong bất kỳ hình ảnh nào bằng một bầu trời mới do AI tạo ra dựa trên mô tả của bạn.',
        upload_type: 'single',
        controls: [
            { 
                id: 'prompt', 
                type: 'prompt', 
                label_en: 'Sky Description', 
                label_vi: 'Mô tả Bầu trời', 
                defaultValue: { en: 'A realistic sky with soft, wispy clouds during a beautiful sunset.', vi: 'Một bầu trời chân thực với những đám mây mỏng, nhẹ trong một buổi hoàng hôn đẹp.' }, 
                group: 'concept'
            },
            NEGATIVE_PROMPT_CONTROL,
            { 
                id: 'masking-tool', 
                type: 'masking-tool', 
                label_en: 'Manual Sky Selection (Optional)', 
                label_vi: 'Chọn Bầu trời Thủ công (Tùy chọn)', 
                defaultValue: 'brush', 
                group: 'parameters'
            },
            OUTPUT_FORMAT_CONTROL,
        ]
    },
    {
        id: 'image-upscaling',
        name_en: 'Image Upscaling',
        name_vi: 'Nâng cấp ảnh',
        description_en: 'Increase the resolution and enhance the detail of your images using AI.',
        description_vi: 'Tăng độ phân giải và cải thiện chi tiết hình ảnh của bạn bằng AI.',
        upload_type: 'single',
        controls: [
            {
                id: 'upscale_factor',
                type: 'select',
                label_en: 'Upscale Factor',
                label_vi: 'Hệ số nâng cấp',
                options: [
                    { value: '2x', label_en: '2x Upscale', label_vi: 'Nâng cấp 2x' },
                    { value: '4x', label_en: '4x Upscale', label_vi: 'Nâng cấp 4x' },
                    { value: '4k', label_en: '4K Resolution', label_vi: 'Độ phân giải 4K' },
                ],
                defaultValue: '2x',
                group: 'output'
            },
            {
                id: 'sharpening_level',
                type: 'slider',
                label_en: 'Sharpening Level',
                label_vi: 'Mức độ làm nét',
                min: 1,
                max: 3,
                step: 1,
                defaultValue: 2,
                group: 'parameters'
            },
            NEGATIVE_PROMPT_CONTROL,
            OUTPUT_FORMAT_CONTROL,
        ]
    },
    {
        id: 'style-transfer',
        name_en: 'Style Transfer',
        name_vi: 'Chuyển đổi phong cách',
        description_en: 'Apply the style of one or more reference images to your concept.',
        description_vi: 'Áp dụng phong cách của một hoặc nhiều hình ảnh tham chiếu vào ý tưởng của bạn.',
        upload_type: 'single',
        controls: [
            { id: 'prompt', type: 'prompt', label_en: 'Content Prompt', label_vi: 'Mô tả nội dung', defaultValue: { en: 'a portrait of a warrior', vi: 'chân dung một chiến binh' }, group: 'concept' },
            NEGATIVE_PROMPT_CONTROL,
            REFERENCE_IMAGES_CONTROL,
            CONTEXT_LOCK_CONTROL,
            IMAGE_QUALITY_CONTROL,
            ASPECT_RATIO_CONTROL,
            OUTPUT_FORMAT_CONTROL,
            ANGLE_CONTROL
        ]
    },
    {
        id: 'consistent-angles',
        name_en: 'Consistent Angles',
        name_vi: 'Góc chụp nhất quán',
        description_en: 'Generate multiple camera-angle renders from a single source image while preserving absolute contextual consistency across all angles.',
        description_vi: 'Tạo nhiều phối cảnh với các góc chụp khác nhau từ một hình ảnh gốc duy nhất, giữ tuyệt đối tính nhất quán bối cảnh giữa các góc chụp.',
        upload_type: 'single',
        controls: [
            { 
                id: 'prompt', 
                type: 'prompt', 
                label_en: 'Base Prompt', 
                label_vi: 'Mô tả cơ bản', 
                defaultValue: { en: 'a futuristic sports car, photorealistic', vi: 'một chiếc xe thể thao tương lai, chân thực' },
                group: 'concept'
            },
            NEGATIVE_PROMPT_CONTROL,
            REFERENCE_IMAGES_CONTROL,
            CONTEXT_LOCK_CONTROL,
            IMAGE_QUALITY_CONTROL,
            ASPECT_RATIO_CONTROL,
            OUTPUT_FORMAT_CONTROL,
            ANGLE_CONTROL
        ]
    },
    {
        id: 'architecture-design-pro',
        name_en: 'Architecture Design Pro',
        name_vi: 'Thiết kế Kiến trúc Pro',
        description_en: 'Design world-class architecture by combining 2D plans with professional style, material, and context choices.',
        description_vi: 'Thiết kế kiến trúc đẳng cấp thế giới bằng cách kết hợp mặt bằng 2D với các lựa chọn chuyên nghiệp về phong cách, vật liệu và bối cảnh.',
        upload_type: 'multiple',
        controls: [
            { id: 'prompt', type: 'prompt', label_en: 'Core Concept', label_vi: 'Ý tưởng chính', defaultValue: { en: 'a sustainable family home with an open-plan living space', vi: 'một ngôi nhà gia đình bền vững với không gian sống mở' }, group: 'concept' },
            NEGATIVE_PROMPT_CONTROL,
            {
                id: 'building_type', type: 'select', label_en: 'Building Type', label_vi: 'Loại công trình',
                options: COMMON_BUILDING_TYPES,
                defaultValue: 'townhouse', group: 'concept'
            },
            DETAIL_LEVEL_CONTROL,
            {
                id: 'architectural_style', type: 'select', label_en: 'Architectural Style', label_vi: 'Phong cách Kiến trúc',
                options: COMMON_EXTERIOR_ARCHITECTURAL_STYLES,
                defaultValue: 'modern', group: 'style'
            },
            {
                id: 'primary_materials', type: 'select', label_en: 'Primary Materials', label_vi: 'Vật liệu chủ đạo',
                options: COMMON_PRIMARY_MATERIALS,
                defaultValue: 'concrete_and_steel', group: 'style'
            },
            {
                id: 'environmental_context', type: 'select', label_en: 'Environment', label_vi: 'Bối cảnh',
                options: [
                    { value: 'dense_urban', label_en: 'Dense Urban', label_vi: 'Đô thị sầm uất' },
                    { value: 'suburban', label_en: 'Suburban', label_vi: 'Ngoại ô' },
                    { value: 'coastal_waterfront', label_en: 'Coastal / Waterfront', label_vi: 'Ven biển / Sông nước' },
                    { value: 'mountain_forest', label_en: 'Mountain / Forest', label_vi: 'Đồi núi / Rừng' },
                ],
                defaultValue: 'suburban', group: 'context'
            },
            { id: 'moodboard_reference', type: 'moodboard-reference', label_en: 'Moodboard Reference', label_vi: 'Tham chiếu Moodboard', defaultValue: null, group: 'context' },
            REFERENCE_IMAGES_CONTROL,
            {
                id: 'architectural_locks',
                type: 'architectural-lock',
                label_en: 'Architectural Locks',
                label_vi: 'Khóa Kiến trúc',
                defaultValue: {},
                lockOptions: COMMON_ARCHITECTURAL_LOCKS,
                group: 'constraints'
            },
            CONTEXT_LOCK_CONTROL,
            IMAGE_QUALITY_CONTROL,
            ASPECT_RATIO_CONTROL,
            OUTPUT_FORMAT_CONTROL,
            ANGLE_CONTROL
        ]
    },
    {
        id: 'urban-planning-pro',
        name_en: 'Urban & Landscape Planning Pro',
        name_vi: 'Thiết kế Quy hoạch & Cảnh quan Pro',
        description_en: 'Generate master plans and landscape designs with the intelligence of leading urban planners, incorporating global trends.',
        description_vi: 'Tạo quy hoạch tổng thể và thiết kế cảnh quan với trí tuệ của các nhà quy hoạch đô thị hàng đầu, kết hợp các xu hướng toàn cầu.',
        upload_type: 'single',
        controls: [
            { id: 'prompt', type: 'prompt', label_en: 'Core Vision', label_vi: 'Tầm nhìn chính', defaultValue: { en: 'A vibrant, sustainable mixed-use community hub', vi: 'Một trung tâm cộng đồng đa chức năng sôi động và bền vững' }, group: 'concept' },
            NEGATIVE_PROMPT_CONTROL,
            {
                id: 'project_scale', type: 'select', label_en: 'Project Scale', label_vi: 'Quy mô Dự án',
                options: COMMON_URBAN_PROJECT_TYPES,
                defaultValue: 'modern_urban_area', group: 'concept'
            },
            {
                id: 'planning_style', type: 'select', label_en: 'Planning Style', label_vi: 'Phong cách Quy hoạch',
                options: [
                    { value: 'smart_tech_driven', label_en: 'Smart & Tech-Driven', label_vi: 'Thông minh & Công nghệ' },
                    { value: 'green_sustainable', label_en: 'Green & Sustainable', label_vi: 'Xanh & Bền vững' },
                    { value: 'new_urbanism', label_en: 'New Urbanism', label_vi: 'Chủ nghĩa Đô thị mới' },
                    { value: 'transit_oriented', label_en: 'Transit-Oriented', label_vi: 'Định hướng Giao thông Công cộng' },
                    { value: 'traditional_vietnamese_village', label_en: 'Traditional Vietnamese Village', label_vi: 'Làng truyền thống Việt Nam' },
                ],
                defaultValue: 'green_sustainable', group: 'style'
            },
            {
                id: 'key_elements', type: 'select', label_en: 'Key Elements', label_vi: 'Yếu tố chủ chốt',
                options: [
                    { value: 'pedestrian_plazas', label_en: 'Pedestrian-friendly streets & plazas', label_vi: 'Phố đi bộ & quảng trường' },
                    { value: 'green_corridors_biodiversity', label_en: 'Green corridors & biodiversity', label_vi: 'Hành lang xanh & đa dạng sinh học' },
                    { value: 'mixed_use_buildings_vertical_gardens', label_en: 'Mixed-use buildings with vertical gardens', label_vi: 'Công trình hỗn hợp với vườn đứng' },
                    { value: 'integrated_water_features', label_en: 'Integrated water features & drainage', label_vi: 'Mặt nước & thoát nước tích hợp' },
                    { value: 'iconic_public_art', label_en: 'Iconic public art & cultural landmarks', label_vi: 'Nghệ thuật công cộng & công trình văn hóa biểu tượng' },
                ],
                defaultValue: 'green_corridors_biodiversity', group: 'style'
            },
            {
                id: 'density', type: 'select', label_en: 'Density', label_vi: 'Mật độ',
                options: [
                    { value: 'low_density_suburban', label_en: 'Low-Density Suburban', label_vi: 'Mật độ thấp - Ngoại ô' },
                    { value: 'medium_density_urban', label_en: 'Medium-Density Urban', label_vi: 'Mật độ trung bình - Đô thị' },
                    { value: 'high_density_metropolis', label_en: 'High-Density Metropolis', label_vi: 'Mật độ cao - Đại đô thị' },
                ],
                defaultValue: 'medium_density_urban', group: 'parameters'
            },
            DETAIL_LEVEL_CONTROL,
            { id: 'moodboard_reference', type: 'moodboard-reference', label_en: 'Moodboard Reference', label_vi: 'Tham chiếu Moodboard', defaultValue: null, group: 'context' },
            REFERENCE_IMAGES_CONTROL,
            CONTEXT_LOCK_CONTROL,
            IMAGE_QUALITY_CONTROL,
            ASPECT_RATIO_CONTROL,
            OUTPUT_FORMAT_CONTROL,
            ANGLE_CONTROL
        ]
    },
    {
        id: 'interior-design-pro',
        name_en: 'Interior Design Pro',
        name_vi: 'Thiết kế Nội thất Pro',
        description_en: 'Create stunning, world-class interior designs from 2D floor plans, infused with the expertise of top designers and global trends.',
        description_vi: 'Tạo ra các thiết kế nội thất đẳng cấp thế giới từ mặt bằng 2D, kết hợp chuyên môn của các nhà thiết kế hàng đầu và xu hướng toàn cầu.',
        upload_type: 'single',
        controls: [
            { id: 'prompt', type: 'prompt', label_en: 'Core Concept', label_vi: 'Ý tưởng chính', defaultValue: { en: 'a cozy and elegant space for relaxation', vi: 'một không gian ấm cúng và thanh lịch để thư giãn' }, group: 'concept' },
            NEGATIVE_PROMPT_CONTROL,
            {
                id: 'room_type', type: 'select', label_en: 'Room / Space Type', label_vi: 'Loại phòng / Không gian',
                options: COMMON_INTERIOR_ROOM_TYPES,
                defaultValue: 'living_room', group: 'concept'
            },
            DETAIL_LEVEL_CONTROL,
            {
                id: 'design_style', type: 'select', label_en: 'Design Style', label_vi: 'Phong cách Thiết kế',
                options: COMMON_INTERIOR_DESIGN_STYLES,
                defaultValue: 'modern', group: 'style'
            },
            {
                id: 'color_palette', type: 'select', label_en: 'Color Palette', label_vi: 'Bảng màu',
                options: [
                    { value: 'neutral_tones_with_light_wood', label_en: 'Neutral Tones & Light Wood', label_vi: 'Tông màu Trung tính & Gỗ sáng' },
                    { value: 'earthy_and_warm_with_natural_textures', label_en: 'Earthy & Warm Textures', label_vi: 'Tông màu Ấm & Tự nhiên' },
                    { value: 'bold_and_vibrant_with_contrasting_accents', label_en: 'Bold & Vibrant Accents', label_vi: 'Táo bạo & Sống động' },
                    { value: 'monochromatic_with_metallic_details', label_en: 'Monochromatic & Metallic', label_vi: 'Đơn sắc & Kim loại' },
                ],
                defaultValue: 'neutral_tones_with_light_wood', group: 'style'
            },
             { id: 'key_furniture_piece', type: 'prompt', label_en: 'Key Furniture Piece', label_vi: 'Nội thất chủ chốt', defaultValue: { en: 'a large, comfortable L-shaped sectional sofa', vi: 'một chiếc ghế sofa góc chữ L lớn và thoải mái' }, group: 'concept' },
             { id: 'moodboard_reference', type: 'moodboard-reference', label_en: 'Moodboard Reference', label_vi: 'Tham chiếu Moodboard', defaultValue: null, group: 'context' },
             REFERENCE_IMAGES_CONTROL,
            {
                id: 'architectural_locks',
                type: 'architectural-lock',
                label_en: 'Architectural Locks',
                label_vi: 'Khóa Kiến trúc',
                defaultValue: {},
                lockOptions: [
                    ...COMMON_ARCHITECTURAL_LOCKS,
                    { id: 'lock_furniture_layout', label_en: 'Lock Furniture Layout', label_vi: 'Khóa Bố trí Nội thất', icon: 'LockFurniture' },
                ],
                group: 'constraints'
            },
            CONTEXT_LOCK_CONTROL,
            IMAGE_QUALITY_CONTROL,
            ASPECT_RATIO_CONTROL,
            OUTPUT_FORMAT_CONTROL,
            ANGLE_CONTROL
        ]
    },
    {
        id: 'environmental-impact-analysis',
        name_en: 'Environmental Impact Analysis',
        name_vi: 'Phân tích Tác động Môi trường',
        description_en: 'Analyze the environmental impact of a design based on materials, area, and site location.',
        description_vi: 'Phân tích tác động môi trường của một thiết kế dựa trên vật liệu, diện tích và vị trí khu đất.',
        upload_type: 'single',
        controls: [
            { id: 'prompt', type: 'prompt', label_en: 'Design Description', label_vi: 'Mô tả Thiết kế', defaultValue: { en: 'A 3-story modern family home with a green roof.', vi: 'Một ngôi nhà gia đình hiện đại 3 tầng có mái xanh.' }, group: 'concept' },
            {
                id: 'building_type', type: 'select', label_en: 'Building Type', label_vi: 'Loại công trình',
                options: COMMON_BUILDING_TYPES,
                defaultValue: 'detached_villa', group: 'concept'
            },
            { 
                id: 'building_area', type: 'slider', label_en: 'Gross Floor Area (GFA)', label_vi: 'Tổng diện tích sàn (GFA)', 
                min: 100, max: 10000, step: 50, defaultValue: 500, group: 'concept'
            },
            { 
                id: 'num_floors', type: 'slider', label_en: 'Number of Floors', label_vi: 'Số tầng', 
                min: 1, max: 50, step: 1, defaultValue: 3, group: 'concept'
            },
            {
                id: 'primary_materials', type: 'select', label_en: 'Primary Materials', label_vi: 'Vật liệu chủ đạo',
                options: COMMON_PRIMARY_MATERIALS,
                defaultValue: 'concrete_and_steel', group: 'style'
            },
            { id: 'location', type: 'location-picker', label_en: 'Site Location', label_vi: 'Vị trí Khu đất', defaultValue: null, group: 'context' }
        ]
    },
];

export const CUSTOM_ANGLE_CATEGORIES: CustomAngleCategory[] = [
    { id: 'standard', name_en: 'Standard Views', name_vi: 'Góc nhìn tiêu chuẩn' },
    { id: 'cinematic', name_en: 'Cinematic Shots', name_vi: 'Góc quay điện ảnh' },
    { id: 'architectural', name_en: 'Architectural', name_vi: 'Kiến trúc' },
    { id: 'urban-planning', name_en: 'Urban & Planning', name_vi: 'Quy hoạch & Đô thị' },
    { id: 'interior-design', name_en: 'Interior Views', name_vi: 'Góc nhìn Nội thất' },
    { id: 'product', name_en: 'Product Shots', name_vi: 'Chụp sản phẩm' },
    { id: 'dynamic', name_en: 'Dynamic Motion', name_vi: 'Chuyển động' },
    { id: 'portrait', name_en: 'Portrait & Character', name_vi: 'Chân dung & Nhân vật' },
];

export const INITIAL_CUSTOM_ANGLE_PRESETS: CustomAnglePreset[] = [
    // --- Standard ---
    { id: 'front-view', name_en: 'Front View', name_vi: 'Nhìn Chính diện', prompt: 'front view of the subject, centered, eye-level, architectural elevation style', category: 'standard', icon: 'FrontView' },
    { id: 'side-view', name_en: 'Side View', name_vi: 'Nhìn một bên', prompt: 'direct side view of the subject, profile shot, elevation style', category: 'standard', icon: 'SideView' },
    { id: 'back-view', name_en: 'Back View', name_vi: 'Nhìn từ phía sau', prompt: 'direct back view of the subject, rear elevation', category: 'standard', icon: 'BackView' },
    { id: 'top-down', name_en: 'Top-Down / Plan', name_vi: 'Nhìn từ trên / Mặt bằng', prompt: 'orthographic top-down view, directly above, plan view, no perspective', category: 'standard', icon: 'TopDownView' },
    { id: 'bottom-up', name_en: 'Bottom-Up View', name_vi: 'Nhìn từ dưới lên', prompt: 'view from directly below, looking straight up at the subject, worms-eye view', category: 'standard', icon: 'BottomUpView' },
    { id: 'three-quarter', name_en: '3/4 View', name_vi: 'Góc 3/4', prompt: 'three-quarter view showing the front and one side, revealing form and depth', category: 'standard', icon: 'ThreeQuarterView' },
    
    // --- Cinematic ---
    { id: 'high-angle', name_en: 'High Angle', name_vi: 'Góc cao', prompt: 'high angle shot, looking down at the subject, establishing dominance or context', category: 'cinematic', icon: 'HighAngle' },
    { id: 'low-angle', name_en: 'Low Angle', name_vi: 'Góc thấp', prompt: 'low angle shot, looking up at the subject to make it look imposing or majestic', category: 'cinematic', icon: 'LowAngle' },
    { id: 'dutch-angle', name_en: 'Dutch Angle', name_vi: 'Góc nghiêng', prompt: 'dramatic dutch angle shot, tilted camera, creating a sense of unease or dynamic tension', category: 'cinematic', icon: 'DutchAngle' },
    { id: 'wide-shot', name_en: 'Wide Shot', name_vi: 'Góc rộng', prompt: 'wide shot, showing the subject within its environment, establishing shot', category: 'cinematic', icon: 'WideShot' },
    { id: 'extreme-wide', name_en: 'Extreme Wide', name_vi: 'Góc siêu rộng', prompt: 'extreme wide shot, subject is small in a vast landscape, emphasizing scale and location', category: 'cinematic', icon: 'ExtremeWideShot' },
    { id: 'close-up', name_en: 'Close-Up', name_vi: 'Cận cảnh', prompt: 'close-up shot, focusing on a specific detail of the subject, revealing texture or emotion', category: 'cinematic', icon: 'CloseUp' },
    { id: 'extreme-close-up', name_en: 'Extreme Close-Up', name_vi: 'Cận cảnh chi tiết', prompt: 'extreme close-up shot, showing intricate detail, macro shot', category: 'cinematic', icon: 'ExtremeCloseUp' },
    { id: 'over-shoulder', name_en: 'Over-the-Shoulder', name_vi: 'Góc qua vai', prompt: 'over-the-shoulder shot, as if viewing the subject from behind a person, connecting viewer to the scene', category: 'cinematic', icon: 'OverTheShoulder' },
    { id: 'pov', name_en: 'Point of View (POV)', name_vi: 'Góc nhìn chủ quan (POV)', prompt: 'point of view shot, as if seeing through the eyes of a character, first-person perspective', category: 'cinematic', icon: 'PointOfView' },

    // --- Architectural ---
    { id: 'birds-eye', name_en: "Bird's Eye View", name_vi: "Tầm nhìn mắt chim", prompt: "bird's eye view, directly overhead but with perspective, showing roofscape and immediate context", category: 'architectural', icon: 'BirdsEyeView' },
    { id: 'one-point-pers', name_en: 'One-Point Perspective', name_vi: 'Phối cảnh một điểm tụ', prompt: 'one-point perspective, looking down a road or corridor, strong vanishing point emphasizing depth', category: 'architectural', icon: 'OnePointPerspective' },
    { id: 'two-point-pers', name_en: 'Two-Point Perspective', name_vi: 'Phối cảnh hai điểm tụ', prompt: 'classic two-point perspective, showing two sides of a building receding to two vanishing points', category: 'architectural', icon: 'TwoPointPerspective' },
    { id: 'isometric', name_en: 'Isometric View', name_vi: 'Góc nhìn Isometric', prompt: 'isometric view, 3D representation without perspective, technical drawing style', category: 'architectural', icon: 'IsometricView' },
    { id: 'axonometric', name_en: 'Axonometric View', name_vi: 'Góc nhìn Axonometric', prompt: 'axonometric projection, exploded or cutaway view of the subject, revealing internal structure', category: 'architectural', icon: 'AxonometricView' },
    { id: 'arch-street-level', name_en: 'Street-Level View', name_vi: 'Góc nhìn từ đường phố', prompt: 'street-level view from a pedestrian perspective, looking up at the facade and capturing the building\'s interaction with the sidewalk and public realm', category: 'architectural' },
    { id: 'arch-corner-perspective', name_en: 'Corner Perspective', name_vi: 'Phối cảnh góc', prompt: 'dramatic two-point perspective from a street corner, capturing the building\'s relationship to both streets and the urban context', category: 'architectural' },
    { id: 'arch-entrance-detail', name_en: 'Entrance Detail', name_vi: 'Chi tiết lối vào', prompt: 'close-up shot focusing on the main entrance, highlighting materials, lighting, and the sense of arrival', category: 'architectural' },
    { id: 'arch-facade-texture', name_en: 'Facade Texture Shot', name_vi: 'Cận cảnh vật liệu mặt đứng', prompt: 'macro-style detail shot of the building facade, focusing on the interplay of materials, textures, joinery, and cast shadows', category: 'architectural' },
    { id: 'arch-roofscape', name_en: 'Roofscape View', name_vi: 'Cảnh quan mái', prompt: 'view of the roofscape, showing details like skylights, green roofs, or solar panels from a slightly elevated angle', category: 'architectural' },
    { id: 'arch-contextual-elevation', name_en: 'Contextual Elevation', name_vi: 'Mặt đứng trong bối cảnh', prompt: 'elevation view showing the building in context with its immediate neighboring structures and streetscape', category: 'architectural' },
    { id: 'arch-dusk-shot', name_en: 'Dusk/Twilight Shot', name_vi: 'Góc chụp hoàng hôn', prompt: 'exterior shot during the blue hour at dusk, with warm interior lights on, showcasing the building\'s transparency and glow', category: 'architectural' },
    { id: 'arch-silhouette', name_en: 'Building Silhouette', name_vi: 'Hình bóng công trình', prompt: 'dramatic shot of the building silhouetted against a vibrant sunrise or sunset', category: 'architectural' },
    { id: 'arch-ground-to-sky', name_en: 'Ground-to-Sky Vertical', name_vi: 'Góc nhìn thẳng đứng từ dưới lên', prompt: 'extreme low-angle worms-eye view from the building\'s base, looking straight up the facade to emphasize verticality and converging lines against the sky', category: 'architectural' },
    { id: 'arch-drone-fly-by', name_en: 'Drone Fly-by', name_vi: 'Góc quay Drone bay ngang', prompt: 'dynamic drone shot, flying parallel to the building facade, showing details with a sense of motion', category: 'architectural' },
    { id: 'arch-sectional-perspective', name_en: 'Sectional Perspective', name_vi: 'Phối cảnh mặt cắt', prompt: '3D cutaway sectional perspective showing multiple floors, the relationship between interior spaces, and structural elements', category: 'architectural' },
    { id: 'arch-cantilever-detail', name_en: 'Cantilever Detail', name_vi: 'Chi tiết Console', prompt: 'low-angle shot that emphasizes a dramatic cantilevered volume and the space beneath it, showcasing the structural engineering', category: 'architectural' },
    { id: 'arch-atrium-view', name_en: 'Atrium View', name_vi: 'Góc nhìn giếng trời', prompt: 'view from the ground floor of a multi-story atrium, looking up towards the skylight and surrounding balconies', category: 'architectural' },
    { id: 'arch-courtyard-perspective', name_en: 'Courtyard Perspective', name_vi: 'Phối cảnh sân trong', prompt: 'serene view from within a private internal courtyard, focusing on landscaping, privacy, and light', category: 'architectural' },
    { id: 'arch-hero-shot', name_en: 'Architectural Hero Shot', name_vi: 'Góc chụp "Hero" kiến trúc', prompt: 'a wide, majestic, often low-angle shot of the building in its context, designed to be awe-inspiring and iconic', category: 'architectural' },
    { id: 'arch-framed-view', name_en: 'Framed View', name_vi: 'Góc nhìn có khung', prompt: 'a view of the building as seen through a foreground element like an archway, window, or canopy of trees, creating depth and a sense of discovery', category: 'architectural' },
    { id: 'arch-reflected-view', name_en: 'Reflected View', name_vi: 'Góc nhìn phản chiếu', prompt: 'a shot focusing on the building\'s reflection in a body of water, a wet street, or the glass facade of an adjacent building', category: 'architectural' },
    { id: 'arch-light-and-shadow', name_en: 'Light and Shadow Play', name_vi: 'Góc chụp ánh sáng & bóng đổ', prompt: 'a shot composed specifically to highlight the dramatic play of light and shadow across the building\'s surfaces and forms, often in harsh sunlight', category: 'architectural' },
    { id: 'arch-abstract-detail', name_en: 'Abstract Detail', name_vi: 'Chi tiết trừu tượng', prompt: 'an extreme close-up, abstract composition focusing on the intersection of two materials, a unique joint, or a small, repeating pattern on the facade', category: 'architectural' },
    { id: 'arch-structure-detail', name_en: 'Structural Detail', name_vi: 'Chi tiết kết cấu', prompt: 'a view that highlights a key structural element, such as a soaring column, an exposed truss, or a complex joint, showcasing the engineering artistry', category: 'architectural' },
    { id: 'arch-interior-to-exterior', name_en: 'Interior to Exterior View', name_vi: 'Góc nhìn từ trong ra ngoài', prompt: 'a view from inside the building looking out, framing the exterior landscape or cityscape through a large window or opening', category: 'architectural' },
    { id: 'arch-with-human-scale', name_en: 'View with Human Scale', name_vi: 'Góc nhìn có tỷ lệ người', prompt: 'a shot that includes one or more people to provide a sense of scale and show how the building is used and experienced', category: 'architectural' },

    // --- Urban Planning ---
    { id: 'urban-masterplan-aerial', name_en: 'Masterplan Aerial', name_vi: 'Tổng mặt bằng từ trên cao', prompt: 'high-altitude aerial top-down view of the entire masterplan, clearly showing zoning, circulation networks, and green spaces', category: 'urban-planning' },
    { id: 'urban-district-oblique', name_en: 'District Oblique View', name_vi: 'Góc nhìn xiên quận huyện', prompt: 'oblique aerial view of a city district, showing building massing, public spaces, and the urban fabric', category: 'urban-planning' },
    { id: 'urban-public-square', name_en: 'Public Square Perspective', name_vi: 'Phối cảnh quảng trường', prompt: 'eye-level perspective from within a bustling public square, filled with people, seating, and landscaping, showing human scale', category: 'urban-planning' },
    { id: 'urban-streetscape', name_en: 'Streetscape View', name_vi: 'Cảnh quan đường phố', prompt: 'vibrant streetscape view showing building facades, wide pedestrian walkways, street furniture, trees, and active ground floors', category: 'urban-planning' },
    { id: 'urban-green-corridor', name_en: 'Green Corridor', name_vi: 'Hành lang xanh', prompt: 'perspective view looking down a linear park or green corridor, emphasizing landscaping, bike paths, and pedestrian flow', category: 'urban-planning' },
    { id: 'urban-waterfront', name_en: 'Waterfront Promenade', name_vi: 'Lối đi dạo bờ sông/biển', prompt: 'view from a lively waterfront promenade, looking back at the urban skyline across the water', category: 'urban-planning' },
    { id: 'urban-transit-hub', name_en: 'Transit Hub Entrance', name_vi: 'Lối vào trung tâm trung chuyển', prompt: 'view of a major transit hub entrance (train station, metro), showing the integration of transport, public space, and architecture', category: 'urban-planning' },
    { id: 'urban-night', name_en: 'Nighttime Urbanism', name_vi: 'Đô thị về đêm', prompt: 'vibrant night shot of a lit urban area, highlighting street lighting, facade lighting, light rail, and public activity after dark', category: 'urban-planning' },
    { id: 'urban-rooftop-view', name_en: 'Rooftop Garden View', name_vi: 'Góc nhìn từ vườn trên mái', prompt: 'view from a lush rooftop garden or terrace looking out over the surrounding cityscape', category: 'urban-planning' },
    { id: 'urban-street-corner', name_en: 'Human-Centric Corner', name_vi: 'Góc phố lấy con người làm trung tâm', prompt: 'a busy street corner with pedestrians, cyclists, outdoor cafe seating, and active storefronts, emphasizing mixed-use urban life', category: 'urban-planning' },
    { id: 'urban-pedestrian-bridge', name_en: 'Pedestrian Bridge View', name_vi: 'Góc nhìn từ cầu đi bộ', prompt: 'view from an elegantly designed pedestrian bridge looking over a busy street, park, or river', category: 'urban-planning' },
    { id: 'urban-market-street', name_en: 'Market Street', name_vi: 'Phố chợ', prompt: 'eye-level view of a bustling pedestrian-only market street with vendors, stalls, and shoppers', category: 'urban-planning' },
    { id: 'urban-zoning-transition', name_en: 'Zoning Transition Aerial', name_vi: 'Góc nhìn chuyển tiếp phân khu', prompt: 'aerial view showing the transition between a high-density commercial zone and a lower-density residential neighborhood', category: 'urban-planning' },
    { id: 'urban-infrastructure-art', name_en: 'Sculptural Infrastructure', name_vi: 'Hạ tầng điêu khắc', prompt: 'dramatic shot highlighting a piece of infrastructure (like a bridge or overpass) as a sculptural element in the landscape', category: 'urban-planning' },
    { id: 'urban-alleyway-perspective', name_en: 'Alleyway Perspective', name_vi: 'Phối cảnh trong hẻm', prompt: 'a narrow, atmospheric one-point perspective down a charming alleyway, focusing on textures, lighting, and human scale', category: 'urban-planning' },
    { id: 'urban-layered-vista', name_en: 'Layered Urban Vista', name_vi: 'Viễn cảnh đô thị nhiều lớp', prompt: 'a telephoto shot of the city, compressing layers of buildings and landscape to create a dense, textured vista with foreground, midground, and background elements', category: 'urban-planning' },
    { id: 'urban-long-exposure', name_en: 'Long Exposure Flow', name_vi: 'Dòng chảy phơi sáng dài', prompt: 'a long exposure shot at dusk showing light trails from traffic, illustrating the circulation and energy of the city', category: 'urban-planning' },

    // --- Interior Design ---
    { id: 'interior-wide', name_en: 'Wide Angle Room Shot', name_vi: 'Góc rộng toàn phòng', prompt: 'a wide-angle shot of the interior space, capturing the entire room and showing its overall layout and volume', category: 'interior-design' },
    { id: 'interior-cozy-corner', name_en: 'Cozy Corner Detail', name_vi: 'Chi tiết góc ấm cúng', prompt: 'detailed shot of a cozy reading corner with an armchair, floor lamp, and side table, focusing on textures and warm mood', category: 'interior-design' },
    { id: 'interior-kitchen-island', name_en: 'Kitchen Island Focus', name_vi: 'Tập trung vào đảo bếp', prompt: 'perspective shot centered on the kitchen island, showing countertop material, fixtures, and its function as a social hub', category: 'interior-design' },
    { id: 'interior-view-out', name_en: 'View Out from Inside', name_vi: 'Góc nhìn từ trong ra ngoài', prompt: 'view from inside a room looking out through a large window or open balcony doors, showing the connection to the outdoors', category: 'interior-design' },
    { id: 'interior-vanity-shot', name_en: 'Bathroom Vanity', name_vi: 'Bàn trang điểm phòng tắm', prompt: 'symmetrical, front-on shot of the bathroom vanity, focusing on mirrors, sinks, fixtures, materials, and lighting', category: 'interior-design' },
    { id: 'interior-hallway-perspective', name_en: 'Hallway Perspective', name_vi: 'Phối cảnh hành lang', prompt: 'dramatic one-point perspective looking down a long hallway or corridor, emphasizing depth, lighting, and materials', category: 'interior-design' },
    { id: 'interior-material-transition', name_en: 'Material Transition Detail', name_vi: 'Chi tiết chuyển tiếp vật liệu', prompt: 'a close-up, floor-level shot showing the beautiful transition between two different materials, like wood flooring meeting hexagonal tiles', category: 'interior-design' },
    { id: 'interior-staircase', name_en: 'Feature Staircase', name_vi: 'Cầu thang điểm nhấn', prompt: 'a shot that captures a feature staircase as a sculptural element, highlighting its design, materials, and railing', category: 'interior-design' },
    { id: 'interior-natural-light', name_en: 'Natural Light & Shadow', name_vi: 'Ánh sáng tự nhiên & Bóng đổ', prompt: 'shot showing natural light streaming through a window, creating interesting patterns of light and shadow on the floor and walls', category: 'interior-design' },
    { id: 'interior-ceiling-detail', name_en: 'Ceiling Detail', name_vi: 'Chi tiết trần', prompt: 'a looking-up shot focusing on a unique ceiling design, recessed lighting, chandeliers, or exposed structural elements', category: 'interior-design' },
    { id: 'interior-flat-lay', name_en: 'Material Palette Flat Lay', name_vi: 'Flat Lay bảng vật liệu', prompt: 'a top-down flat lay composition of the material palette for the room: fabric swatches, wood samples, stone tiles, and metal finishes', category: 'interior-design' },
    { id: 'interior-bookshelf', name_en: 'Styled Bookshelf Detail', name_vi: 'Chi tiết kệ sách được bài trí', prompt: 'a close-up, artfully styled shot of a bookshelf, focusing on the arrangement of books, decorative objects, and plants', category: 'interior-design' },
    { id: 'interior-dining-table', name_en: 'Dining Table Setting', name_vi: 'Bài trí bàn ăn', prompt: 'shot of a fully set dining table, focusing on the centerpiece, dinnerware, lighting fixture above, and overall ambiance', category: 'interior-design' },
    { id: 'interior-vignette', name_en: 'Entryway Vignette', name_vi: 'Tiểu cảnh lối vào', prompt: 'a welcoming shot of the entryway, featuring a console table, mirror, artwork, and decorative lighting', category: 'interior-design' },
    { id: 'interior-layered-view', name_en: 'Layered View Through Doorway', name_vi: 'Góc nhìn xuyên phòng', prompt: 'a carefully composed, layered view looking from one room through a doorway into another, creating a sense of depth and connection', category: 'interior-design' },
    { id: 'interior-symmetrical-room', name_en: 'Symmetrical Room View', name_vi: 'Góc nhìn phòng đối xứng', prompt: 'perfectly centered one-point perspective of a room, creating a strong sense of balance and symmetry, Wes Anderson style', category: 'interior-design' },
    { id: 'interior-furniture-grouping', name_en: 'Furniture Grouping', name_vi: 'Bố cục nhóm nội thất', prompt: 'a medium shot focusing on a specific arrangement of furniture, like a sofa, armchairs, and coffee table, showing their relationship', category: 'interior-design' },
    { id: 'interior-detail-dof', name_en: 'Detail with Shallow DOF', name_vi: 'Chi tiết với DOF nông', prompt: 'a very close-up shot of a small decor item, hardware, or material texture, with a very shallow depth of field blurring the background', category: 'interior-design' },
    { id: 'interior-looking-down', name_en: 'View from Above', name_vi: 'Nhìn từ trên cao', prompt: 'a view looking down into a space from a higher vantage point, such as a mezzanine, loft, or the top of a staircase', category: 'interior-design' },

    // --- Product ---
    { id: 'hero-shot', name_en: 'Hero Shot', name_vi: 'Góc chụp "Hero"', prompt: 'dramatic hero shot of the product, on a clean background, studio lighting', category: 'product', icon: 'HeroShot' },
    { id: 'flat-lay', name_en: 'Flat Lay', name_vi: 'Flat Lay', prompt: 'flat lay, top-down view of the object arranged with other items', category: 'product', icon: 'FlatLay' },
    { id: 'detail-macro', name_en: 'Detail Macro', name_vi: 'Cận cảnh Macro', prompt: 'macro photography, extreme close-up on product texture and details', category: 'product', icon: 'DetailMacro' },
    { id: 'lifestyle', name_en: 'Lifestyle Shot', name_vi: 'Góc chụp đời sống', prompt: 'lifestyle shot, product being used in a natural, real-world context', category: 'product', icon: 'LifestyleShot' },
    { id: 'packaging', name_en: 'Packaging Shot', name_vi: 'Góc chụp bao bì', prompt: 'product shown with its packaging, commercial shot', category: 'product', icon: 'PackagingShot' },
    { id: 'floating', name_en: 'Floating/Levitating', name_vi: 'Bay lơ lửng', prompt: 'object floating in mid-air, surreal and clean aesthetic', category: 'product', icon: 'FloatingShot' },

    // --- Dynamic ---
    { id: 'panning', name_en: 'Panning Shot', name_vi: 'Góc lia máy', prompt: 'panning shot, object in focus and moving, background is blurred with motion', category: 'dynamic', icon: 'PanningShot' },
    { id: 'motion-blur', name_en: 'Motion Blur', name_vi: 'Mờ chuyển động', prompt: 'action shot with motion blur to convey speed', category: 'dynamic', icon: 'MotionBlur' },
    { id: 'high-speed', name_en: 'High-Speed Action', name_vi: 'Hành động tốc độ cao', prompt: 'high-speed photography, capturing a fast-moving object with perfect clarity', category: 'dynamic', icon: 'HighSpeedAction' },
    { id: 'frozen-moment', name_en: 'Frozen Moment', name_vi: 'Khoảnh khắc đóng băng', prompt: 'a frozen moment in time, like a splash or explosion, time-freeze', category: 'dynamic', icon: 'FrozenMoment' },
    { id: 'long-exposure', name_en: 'Long Exposure', name_vi: 'Phơi sáng dài', prompt: 'long exposure shot, showing light trails or water movement', category: 'dynamic', icon: 'LongExposure' },

    // --- Portrait ---
    { id: 'headshot', name_en: 'Headshot', name_vi: 'Chụp chân dung', prompt: 'professional headshot, shoulders up, clean background', category: 'portrait', icon: 'Headshot' },
    { id: 'full-body', name_en: 'Full Body Shot', name_vi: 'Chụp toàn thân', prompt: 'full body shot of the character, showing entire outfit', category: 'portrait', icon: 'FullBodyShot' },
    { id: 'profile-shot', name_en: 'Profile Shot', name_vi: 'Chụp góc nghiêng', prompt: 'profile shot, side view of the character', category: 'portrait', icon: 'ProfileShot' },
    { id: 'environmental', name_en: 'Environmental Portrait', name_vi: 'Chân dung trong bối cảnh', prompt: 'environmental portrait, character in their natural surroundings or workspace', category: 'portrait', icon: 'EnvironmentalPortrait' },
    { id: 'candid-shot', name_en: 'Candid Shot', name_vi: 'Chụp tự nhiên', prompt: 'candid shot, character appears natural and unposed', category: 'portrait', icon: 'CandidShot' },
    { id: 'silhouette', name_en: 'Silhouette', name_vi: 'Hình bóng', prompt: 'silhouette of the character against a bright background like a sunset', category: 'portrait', icon: 'Silhouette' },
    
    // --- Architectural Photography ---
    { id: 'arch-photo-front-morning', name_en: 'Photo: Front (Morning)', name_vi: 'Ảnh: Mặt đứng (Sáng)', prompt: "Summer morning front elevation, modern building, human figures for scale, 4K photorealistic, ultra-realistic lighting, consistent background.", category: 'architectural' },
    { id: 'arch-photo-front-afternoon', name_en: 'Photo: Front (Afternoon)', name_vi: 'Ảnh: Mặt đứng (Chiều)', prompt: "Summer afternoon front elevation, golden hour sunlight, human figures for scale, 4K photorealistic, cinematic shadows.", category: 'architectural' },
    { id: 'arch-photo-front-night', name_en: 'Photo: Front (Night)', name_vi: 'Ảnh: Mặt đứng (Tối)', prompt: "Summer night front elevation, illuminated facade, human figures, 4K HDR photorealistic, cinematic night lighting.", category: 'architectural' },
    { id: 'arch-photo-side-morning', name_en: 'Photo: Side (Morning)', name_vi: 'Ảnh: Mặt bên (Sáng)', prompt: "Summer morning side elevation, modern building, people for scale, 4K photorealistic, consistent background, realistic shadows.", category: 'architectural' },
    { id: 'arch-photo-side-afternoon', name_en: 'Photo: Side (Afternoon)', name_vi: 'Ảnh: Mặt bên (Chiều)', prompt: "Summer afternoon side elevation, golden sunlight, ultra-realistic 4K HDR, human figures for scale.", category: 'architectural' },
    { id: 'arch-photo-side-night', name_en: 'Photo: Side (Night)', name_vi: 'Ảnh: Mặt bên (Tối)', prompt: "Summer night side elevation, illuminated facade, human figures, 4K HDR photorealistic, cinematic lighting.", category: 'architectural' },
    { id: 'arch-photo-birdseye-morning', name_en: "Photo: Bird's Eye (Morning)", name_vi: 'Ảnh: Mắt chim (Sáng)', prompt: "Summer morning aerial top-down view, surrounding buildings, people and vehicles for scale, 4K photorealistic, ultra-realistic lighting.", category: 'architectural' },
    { id: 'arch-photo-birdseye-afternoon', name_en: "Photo: Bird's Eye (Afternoon)", name_vi: 'Ảnh: Mắt chim (Chiều)', prompt: "Summer afternoon aerial view, golden hour sunlight, people and vehicles for scale, 4K photorealistic, cinematic shadows.", category: 'architectural' },
    { id: 'arch-photo-birdseye-night', name_en: "Photo: Bird's Eye (Night)", name_vi: 'Ảnh: Mắt chim (Tối)', prompt: "Summer night aerial view, illuminated buildings, people and vehicles for scale, 4K HDR photorealistic, cinematic night lighting.", category: 'architectural' },
    { id: 'arch-photo-corner-morning', name_en: 'Photo: Corner (Morning)', name_vi: 'Ảnh: Phối cảnh góc (Sáng)', prompt: "Summer morning three-quarter corner perspective, modern building, people near entrance for scale, 4K photorealistic, cinematic lighting.", category: 'architectural' },
    { id: 'arch-photo-corner-afternoon', name_en: 'Photo: Corner (Afternoon)', name_vi: 'Ảnh: Phối cảnh góc (Chiều)', prompt: "Summer afternoon corner perspective, warm shadows, ultra-realistic 4K HDR, people for scale.", category: 'architectural' },
    { id: 'arch-photo-corner-night', name_en: 'Photo: Corner (Night)', name_vi: 'Ảnh: Phối cảnh góc (Tối)', prompt: "Summer night corner perspective, illuminated facade, human figures for scale, 4K HDR photorealistic.", category: 'architectural' },
    { id: 'arch-photo-street-morning', name_en: 'Photo: Street (Morning)', name_vi: 'Ảnh: Đường phố (Sáng)', prompt: "Summer morning street-level perspective, modern building, people walking for scale, 4K HDR photorealistic, consistent background.", category: 'architectural' },
    { id: 'arch-photo-street-afternoon', name_en: 'Photo: Street (Afternoon)', name_vi: 'Ảnh: Đường phố (Chiều)', prompt: "Summer afternoon street view, golden sunlight, long shadows, human figures for scale, 4K HDR ultra-realistic.", category: 'architectural' },
    { id: 'arch-photo-street-night', name_en: 'Photo: Street (Night)', name_vi: 'Ảnh: Đường phố (Tối)', prompt: "Summer night street view, warm street lamps, illuminated facade, people for scale, 4K HDR photorealistic.", category: 'architectural' },
    { id: 'arch-photo-courtyard-morning', name_en: 'Photo: Courtyard (Morning)', name_vi: 'Ảnh: Sân trong (Sáng)', prompt: "Summer morning courtyard exterior, people for scale, trees and pathways, 4K HDR photorealistic.", category: 'architectural' },
    { id: 'arch-photo-courtyard-afternoon', name_en: 'Photo: Courtyard (Afternoon)', name_vi: 'Ảnh: Sân trong (Chiều)', prompt: "Summer afternoon courtyard, golden sunlight, long shadows, human figures for scale, 4K HDR ultra-realistic.", category: 'architectural' },
    { id: 'arch-photo-courtyard-night', name_en: 'Photo: Courtyard (Night)', name_vi: 'Ảnh: Sân trong (Tối)', prompt: "Summer night courtyard, warm lights, people for scale, 4K HDR photorealistic.", category: 'architectural' },
    { id: 'arch-photo-facade-morning', name_en: 'Photo: Facade Detail (Morning)', name_vi: 'Ảnh: Chi tiết mặt đứng (Sáng)', prompt: "Summer morning facade close-up, building textures, human figures for scale, 4K HDR photorealistic, natural light.", category: 'architectural' },
    { id: 'arch-photo-facade-afternoon', name_en: 'Photo: Facade Detail (Afternoon)', name_vi: 'Ảnh: Chi tiết mặt đứng (Chiều)', prompt: "Summer afternoon facade detail, warm shadows, people for scale, 4K HDR ultra-realistic.", category: 'architectural' },
    { id: 'arch-photo-facade-night', name_en: 'Photo: Facade Detail (Night)', name_vi: 'Ảnh: Chi tiết mặt đứng (Tối)', prompt: "Summer night facade detail, illuminated facade, human figures, 4K HDR photorealistic.", category: 'architectural' },
    { id: 'arch-photo-exterior-morning', name_en: 'Photo: Exterior (Morning)', name_vi: 'Ảnh: Ngoại thất (Sáng)', prompt: "Summer morning exterior, modern building, human figures for scale, 4K HDR photorealistic.", category: 'architectural' },
    { id: 'arch-photo-exterior-afternoon', name_en: 'Photo: Exterior (Afternoon)', name_vi: 'Ảnh: Ngoại thất (Chiều)', prompt: "Summer afternoon exterior, golden sunlight, long shadows, people for scale, 4K HDR ultra-realistic.", category: 'architectural' },
    { id: 'arch-photo-exterior-night', name_en: 'Photo: Exterior (Night)', name_vi: 'Ảnh: Ngoại thất (Tối)', prompt: "Summer night exterior, warm facade lights, human figures for scale, 4K HDR photorealistic.", category: 'architectural' },
    { id: 'arch-photo-rooftop-morning', name_en: 'Photo: Rooftop (Morning)', name_vi: 'Ảnh: Sân thượng (Sáng)', prompt: "Summer morning rooftop view over building complex, people for scale, 4K HDR photorealistic.", category: 'architectural' },
    { id: 'arch-photo-rooftop-afternoon', name_en: 'Photo: Rooftop (Afternoon)', name_vi: 'Ảnh: Sân thượng (Chiều)', prompt: "Summer afternoon rooftop view, golden sunlight, people for scale, ultra-realistic 4K HDR.", category: 'architectural' },
    { id: 'arch-photo-rooftop-night', name_en: 'Photo: Rooftop (Night)', name_vi: 'Ảnh: Sân thượng (Tối)', prompt: "Summer night rooftop view, illuminated buildings, human figures, 4K HDR photorealistic.", category: 'architectural' },
    { id: 'arch-photo-pano-morning', name_en: 'Photo: Panoramic (Morning)', name_vi: 'Ảnh: Toàn cảnh (Sáng)', prompt: "Summer morning panoramic exterior, people for scale, 4K HDR photorealistic, ultra-realistic shadows.", category: 'architectural' },
    { id: 'arch-photo-pano-afternoon', name_en: 'Photo: Panoramic (Afternoon)', name_vi: 'Ảnh: Toàn cảnh (Chiều)', prompt: "Summer afternoon panoramic exterior, golden hour sunlight, human figures for scale, 4K HDR ultra-realistic.", category: 'architectural' },
    { id: 'arch-photo-pano-night', name_en: 'Photo: Panoramic (Night)', name_vi: 'Ảnh: Toàn cảnh (Tối)', prompt: "Summer night panoramic exterior, warm lights, people for scale, 4K HDR photorealistic.", category: 'architectural' },
    { id: 'arch-photo-garden-morning', name_en: 'Photo: Garden (Morning)', name_vi: 'Ảnh: Sân vườn (Sáng)', prompt: "Summer morning garden view, building integrated with landscape, human figures for scale, 4K HDR photorealistic.", category: 'architectural' },
    { id: 'arch-photo-garden-afternoon', name_en: 'Photo: Garden (Afternoon)', name_vi: 'Ảnh: Sân vườn (Chiều)', prompt: "Summer afternoon garden view, warm sunlight, long shadows, people for scale, 4K HDR ultra-realistic.", category: 'architectural' },
    { id: 'arch-photo-garden-night', name_en: 'Photo: Garden (Night)', name_vi: 'Ảnh: Sân vườn (Tối)', prompt: "Summer night garden view, illuminated pathways, human figures for scale, 4K HDR photorealistic.", category: 'architectural' },
    { id: 'arch-photo-int-wide-morning', name_en: 'Photo: Interior Wide (Morning)', name_vi: 'Ảnh: Nội thất rộng (Sáng)', prompt: "Summer morning interior wide-angle, furniture, people for scale, natural sunlight through windows, 4K photorealistic, cinematic composition.", category: 'interior-design' },
    { id: 'arch-photo-int-wide-afternoon', name_en: 'Photo: Interior Wide (Afternoon)', name_vi: 'Ảnh: Nội thất rộng (Chiều)', prompt: "Summer afternoon interior wide-angle, warm sunlight, people interacting, 4K HDR photorealistic, ultra-realistic shadows.", category: 'interior-design' },
    { id: 'arch-photo-int-wide-night', name_en: 'Photo: Interior Wide (Night)', name_vi: 'Ảnh: Nội thất rộng (Tối)', prompt: "Summer night interior wide-angle, warm artificial lights, human figures for scale, 4K HDR photorealistic.", category: 'interior-design' },
    { id: 'arch-photo-int-detail-morning', name_en: 'Photo: Interior Detail (Morning)', name_vi: 'Ảnh: Chi tiết nội thất (Sáng)', prompt: "Summer morning interior detail, furniture textures, human figures for scale, 4K HDR photorealistic, natural sunlight.", category: 'interior-design' },
    { id: 'arch-photo-int-detail-afternoon', name_en: 'Photo: Interior Detail (Afternoon)', name_vi: 'Ảnh: Chi tiết nội thất (Chiều)', prompt: "Summer afternoon interior detail, warm lighting, people interacting, ultra-realistic 4K HDR.", category: 'interior-design' },
    { id: 'arch-photo-int-detail-night', name_en: 'Photo: Interior Detail (Night)', name_vi: 'Ảnh: Chi tiết nội thất (Tối)', prompt: "Summer night interior detail, warm lights, human figures for scale, 4K HDR photorealistic.", category: 'interior-design' },
    { id: 'arch-photo-atrium-morning', name_en: 'Photo: Atrium (Morning)', name_vi: 'Ảnh: Giếng trời (Sáng)', prompt: "Summer morning atrium interior, daylight through glass roof, human figures for scale, 4K HDR photorealistic, cinematic lighting.", category: 'interior-design' },
    { id: 'arch-photo-atrium-afternoon', name_en: 'Photo: Atrium (Afternoon)', name_vi: 'Ảnh: Giếng trời (Chiều)', prompt: "Summer afternoon atrium interior, warm reflections, people interacting, ultra-realistic 4K HDR.", category: 'interior-design' },
    { id: 'arch-photo-atrium-night', name_en: 'Photo: Atrium (Night)', name_vi: 'Ảnh: Giếng trời (Tối)', prompt: "Summer night atrium interior, artificial lights, human figures for scale, 4K HDR photorealistic.", category: 'interior-design' },
    { id: 'arch-photo-lobby-morning', name_en: 'Photo: Lobby (Morning)', name_vi: 'Ảnh: Sảnh (Sáng)', prompt: "Summer morning lobby interior, furniture, people for scale, 4K HDR photorealistic, cinematic lighting.", category: 'interior-design' },
    { id: 'arch-photo-lobby-afternoon', name_en: 'Photo: Lobby (Afternoon)', name_vi: 'Ảnh: Sảnh (Chiều)', prompt: "Summer afternoon lobby interior, warm sunlight, human figures for scale, 4K HDR ultra-realistic.", category: 'interior-design' },
    { id: 'arch-photo-lobby-night', name_en: 'Photo: Lobby (Night)', name_vi: 'Ảnh: Sảnh (Tối)', prompt: "Summer night lobby interior, warm artificial lights, people for scale, 4K HDR photorealistic.", category: 'interior-design' },

];


export const INITIAL_GALLERY_ITEMS: GalleryItem[] = [];

export const AMBIANCE_CATEGORIES: AmbianceCategory[] = [
    { id: 'time', name_en: 'Time of Day', name_vi: 'Thời Gian' },
    { id: 'weather', name_en: 'Weather', name_vi: 'Thời Tiết' },
    { id: 'lighting_style', name_en: 'Lighting Style', name_vi: 'Kiểu Chiếu Sáng' },
    { id: 'atmosphere', name_en: 'Atmosphere', name_vi: 'Không Khí' },
    { id: 'context', name_en: 'Environment', name_vi: 'Môi Trường' },
    { id: 'vietnamese_scenes', name_en: 'Vietnamese Scenes', name_vi: 'Bối cảnh Việt Nam' },
];

export const AMBIANCE_PRESETS: AmbiancePreset[] = [
    // Time of Day
    { id: 'sunrise', category: 'time', name_en: 'Sunrise', name_vi: 'Bình minh', prompt_en: 'early morning sunrise, soft golden light', prompt_vi: 'bình minh sáng sớm, ánh sáng vàng dịu', icon: 'Sunrise' },
    { id: 'midday', category: 'time', name_en: 'Midday', name_vi: 'Giữa trưa', prompt_en: 'bright midday sun, harsh overhead light', prompt_vi: 'nắng trưa gay gắt, ánh sáng gắt từ trên cao', icon: 'Sun' },
    { id: 'golden_hour', category: 'time', name_en: 'Golden Hour', name_vi: 'Giờ vàng', prompt_en: 'golden hour, warm and long shadows', prompt_vi: 'giờ vàng, ấm áp và bóng đổ dài', icon: 'Sunset' },
    { id: 'blue_hour', category: 'time', name_en: 'Blue Hour', name_vi: 'Giờ xanh', prompt_en: 'blue hour, deep blue sky after sunset', prompt_vi: 'giờ xanh, bầu trời xanh thẳm sau hoàng hôn', icon: 'Sunset' },
    { id: 'twilight', category: 'time', name_en: 'Twilight', name_vi: 'Chạng vạng', prompt_en: 'twilight, transition from day to night', prompt_vi: 'chạng vạng, chuyển giao giữa ngày và đêm', icon: 'Moon' },
    { id: 'night', category: 'time', name_en: 'Night', name_vi: 'Ban đêm', prompt_en: 'dark night, starry sky', prompt_vi: 'đêm tối, trời đầy sao', icon: 'Moon' },
    { id: 'magic_hour', category: 'time', name_en: 'Magic Hour', name_vi: 'Giờ ma thuật', prompt_en: 'magic hour, ethereal light', prompt_vi: 'giờ ma thuật, ánh sáng huyền ảo', icon: 'SparklesIcon' },

    // Weather
    { id: 'clear', category: 'weather', name_en: 'Clear Skies', name_vi: 'Trời quang', prompt_en: 'clear skies', prompt_vi: 'bầu trời quang đãng', icon: 'Sun' },
    { id: 'overcast', category: 'weather', name_en: 'Overcast', name_vi: 'Trời u ám', prompt_en: 'overcast, diffused soft light', prompt_vi: 'trời u ám, ánh sáng dịu khuếch tán', icon: 'CloudIcon' },
    { id: 'light_rain', category: 'weather', name_en: 'Light Rain', name_vi: 'Mưa nhẹ', prompt_en: 'light rain, wet surfaces, reflections', prompt_vi: 'mưa nhẹ, bề mặt ẩm ướt, phản chiếu', icon: 'CloudRain' },
    { id: 'stormy', category: 'weather', name_en: 'Stormy', name_vi: 'Bão tố', prompt_en: 'stormy weather, dramatic dark clouds, lightning', prompt_vi: 'thời tiết bão tố, mây đen kịch tính, sấm sét', icon: 'CloudRain' },
    { id: 'foggy', category: 'weather', name_en: 'Foggy', name_vi: 'Sương mù', prompt_en: 'dense fog, mysterious atmosphere', prompt_vi: 'sương mù dày đặc, không khí bí ẩn', icon: 'CloudFog' },
    { id: 'misty', category: 'weather', name_en: 'Misty', name_vi: 'Mờ sương', prompt_en: 'misty morning, soft and diffused', prompt_vi: 'buổi sáng mờ sương, mềm mại và khuếch tán', icon: 'CloudFog' },
    { id: 'snowy', category: 'weather', name_en: 'Snowy', name_vi: 'Tuyết rơi', prompt_en: 'heavy snowfall, everything covered in snow', prompt_vi: 'tuyết rơi dày, mọi thứ phủ đầy tuyết', icon: 'CloudSnow' },
    { id: 'after_rain', category: 'weather', name_en: 'After the Rain', name_vi: 'Sau cơn mưa', prompt_en: 'after the rain, wet pavement, crisp air, clear reflections', prompt_vi: 'sau cơn mưa, vỉa hè ẩm ướt, không khí trong lành, phản chiếu rõ nét', icon: 'CloudRain' },

    // Lighting Style
    { id: 'soft_natural', category: 'lighting_style', name_en: 'Soft Natural', name_vi: 'Tự nhiên dịu nhẹ', prompt_en: 'soft natural lighting', prompt_vi: 'ánh sáng tự nhiên dịu nhẹ', icon: 'Leaf' },
    { id: 'harsh_direct', category: 'lighting_style', name_en: 'Harsh Direct', name_vi: 'Trực tiếp gay gắt', prompt_en: 'harsh direct sunlight, strong shadows', prompt_vi: 'ánh nắng trực tiếp gay gắt, bóng đổ mạnh', icon: 'Sun' },
    { id: 'cinematic', category: 'lighting_style', name_en: 'Cinematic', name_vi: 'Điện ảnh', prompt_en: 'cinematic lighting, dramatic contrast', prompt_vi: 'ánh sáng điện ảnh, tương phản kịch tính', icon: 'Film' },
    { id: 'volumetric', category: 'lighting_style', name_en: 'Volumetric', name_vi: 'Thể tích', prompt_en: 'volumetric lighting, god rays', prompt_vi: 'ánh sáng thể tích, tia sáng', icon: 'Film' },
    { id: 'backlit', category: 'lighting_style', name_en: 'Backlit', name_vi: 'Ngược sáng', prompt_en: 'backlit, silhouette, rim lighting', prompt_vi: 'ngược sáng, hình bóng, ánh sáng viền', icon: 'InvertColorsIcon' },
    { id: 'studio', category: 'lighting_style', name_en: 'Studio', name_vi: 'Studio', prompt_en: 'studio lighting, clean background', prompt_vi: 'ánh sáng studio, nền sạch', icon: 'Camera' },
    { id: 'neon', category: 'lighting_style', name_en: 'Neon', name_vi: 'Neon', prompt_en: 'neon glow, cyberpunk aesthetic', prompt_vi: 'ánh sáng neon, thẩm mỹ cyberpunk', icon: 'Lightbulb' },
    { id: 'warm_interior', category: 'lighting_style', name_en: 'Warm Interior', name_vi: 'Nội thất ấm cúng', prompt_en: 'warm interior lighting, cozy ambiance', prompt_vi: 'ánh sáng nội thất ấm áp, không khí ấm cúng', icon: 'Home' },

    // Atmosphere
    { id: 'serene', category: 'atmosphere', name_en: 'Serene & Tranquil', name_vi: 'Thanh bình & Tĩnh lặng', prompt_en: 'serene, tranquil atmosphere', prompt_vi: 'không khí thanh bình, tĩnh lặng', icon: 'Leaf' },
    { id: 'vibrant', category: 'atmosphere', name_en: 'Vibrant & Energetic', name_vi: 'Sôi động & Năng lượng', prompt_en: 'vibrant and energetic mood', prompt_vi: 'không khí sôi động và đầy năng lượng', icon: 'SparklesIcon' },
    { id: 'moody', category: 'atmosphere', name_en: 'Moody & Dramatic', name_vi: 'Tâm trạng & Kịch tính', prompt_en: 'moody and dramatic atmosphere', prompt_vi: 'không khí tâm trạng và kịch tính', icon: 'Film' },
    { id: 'mysterious', category: 'atmosphere', name_en: 'Mysterious & Ethereal', name_vi: 'Bí ẩn & Huyền ảo', prompt_en: 'mysterious, ethereal mood', prompt_vi: 'không khí bí ẩn, huyền ảo', icon: 'Moon' },
    { id: 'nostalgic', category: 'atmosphere', name_en: 'Nostalgic & Dreamy', name_vi: 'Hoài niệm & Mơ màng', prompt_en: 'nostalgic and dreamy feeling', prompt_vi: 'cảm giác hoài niệm và mơ màng', icon: 'CloudIcon' },
    { id: 'grand', category: 'atmosphere', name_en: 'Grand & Majestic', name_vi: 'Tráng lệ & Hùng vĩ', prompt_en: 'grand and majestic scale', prompt_vi: 'quy mô tráng lệ và hùng vĩ', icon: 'MountainIcon' },
    { id: 'cozy', category: 'atmosphere', name_en: 'Cozy & Intimate', name_vi: 'Ấm cúng & Gần gũi', prompt_en: 'cozy and intimate setting', prompt_vi: 'khung cảnh ấm cúng và gần gũi', icon: 'Home' },

    // Environment (Context)
    { id: 'urban', category: 'context', name_en: 'Urban Cityscape', name_vi: 'Cảnh quan Đô thị', prompt_en: 'in a dense urban cityscape', prompt_vi: 'trong một cảnh quan đô thị sầm uất', icon: 'HomeIcon' },
    { id: 'suburban', category: 'context', name_en: 'Suburban', name_vi: 'Ngoại ô', prompt_en: 'in a quiet suburban neighborhood', prompt_vi: 'trong một khu ngoại ô yên tĩnh', icon: 'Home' },
    { id: 'rural', category: 'context', name_en: 'Rural', name_vi: 'Nông thôn', prompt_en: 'in a rural countryside setting', prompt_vi: 'trong một khung cảnh nông thôn', icon: 'LeafIcon' },
    { id: 'forest', category: 'context', name_en: 'Forest', name_vi: 'Rừng rậm', prompt_en: 'deep in a lush forest', prompt_vi: 'sâu trong một khu rừng rậm', icon: 'LeafIcon' },
    { id: 'mountain', category: 'context', name_en: 'Mountain', name_vi: 'Vùng núi', prompt_en: 'on a majestic mountain range', prompt_vi: 'trên một dãy núi hùng vĩ', icon: 'MountainIcon' },
    { id: 'coastal', category: 'context', name_en: 'Coastal', name_vi: 'Ven biển', prompt_en: 'on a rugged coastline', prompt_vi: 'trên một bờ biển gồ ghề', icon: 'Sun' },
    { id: 'desert', category: 'context', name_en: 'Desert', name_vi: 'Sa mạc', prompt_en: 'in a vast arid desert', prompt_vi: 'trong một sa mạc khô cằn rộng lớn', icon: 'Sun' },

    // Vietnamese Scenes
    { id: 'saigon-street', category: 'vietnamese_scenes', name_en: 'Saigon Street', name_vi: 'Đường phố Sài Gòn', prompt_en: 'bustling Saigon street scene, river of motorbikes, street vendors, vibrant nightlife', prompt_vi: 'cảnh đường phố Sài Gòn nhộn nhịp, dòng sông xe máy, hàng rong, cuộc sống về đêm sôi động', icon: 'TruckIcon' },
    { id: 'hanoi-old-quarter', category: 'vietnamese_scenes', name_en: 'Hanoi Old Quarter', name_vi: 'Phố cổ Hà Nội', prompt_en: 'Hanoi Old Quarter with historic architecture, cyclos, and street vendors', prompt_vi: 'phố cổ Hà Nội với kiến trúc lịch sử, xích lô, và hàng rong', icon: 'HomeIcon' },
    { id: 'ha-long-bay', category: 'vietnamese_scenes', name_en: 'Ha Long Bay', name_vi: 'Vịnh Hạ Long', prompt_en: 'Ha Long Bay with emerald waters and limestone karsts, traditional junk boat', prompt_vi: 'Vịnh Hạ Long với làn nước xanh ngọc và các núi đá vôi, thuyền buồm truyền thống', icon: 'MountainIcon' },
    { id: 'hoi-an-lanterns', category: 'vietnamese_scenes', name_en: 'Hoi An Lanterns', name_vi: 'Đèn lồng Hội An', prompt_en: 'Hoi An ancient town at night with glowing silk lanterns', prompt_vi: 'phố cổ Hội An về đêm với những chiếc đèn lồng lụa phát sáng', icon: 'LightbulbIcon' },
    { id: 'sapa-terraces', category: 'vietnamese_scenes', name_en: 'Sapa Terraces', name_vi: 'Ruộng bậc thang Sapa', prompt_en: 'terraced rice fields in Sapa, misty mountains', prompt_vi: 'những thửa ruộng bậc thang ở Sapa, núi non mờ sương', icon: 'MountainIcon' },
];

// FIX: Add PROMPT_SUGGESTIONS export
export const PROMPT_SUGGESTIONS: { [key: string]: any } = {
    'by_feature': {
        'concept-art': {
            en: [
                "A futuristic cityscape at dusk, neon lights reflecting on wet streets, flying vehicles, cyberpunk style.",
                "An ancient, overgrown temple deep in a jungle, style of Studio Ghibli, soft morning light.",
                "A majestic dragon perched on a snowy mountain peak, fantasy art, detailed scales, style of Frank Frazetta.",
                "Interior of a cozy, cluttered wizard's workshop, magical artifacts, glowing potions, warm lighting.",
            ],
            vi: [
                "Một thành phố tương lai vào lúc hoàng hôn, đèn neon phản chiếu trên đường phố ẩm ướt, xe bay, phong cách cyberpunk.",
                "Một ngôi đền cổ kính, um tùm sâu trong rừng rậm, phong cách Studio Ghibli, ánh sáng buổi sáng dịu nhẹ.",
                "Một con rồng hùng vĩ đậu trên đỉnh núi tuyết, nghệ thuật giả tưởng, vảy chi tiết, phong cách của Frank Frazetta.",
                "Nội thất của một xưởng pháp sư ấm cúng, bừa bộn, với các vật phẩm ma thuật, thuốc phát sáng, ánh sáng ấm áp.",
            ]
        },
        'sketch-to-image': {
             en: [
                "photorealistic render of the sketch, modern architecture, glass and concrete materials, daytime",
                "transform the sketch into a watercolor painting, soft and dreamy atmosphere",
                "render the building from the sketch in a brutalist style, overcast sky, dramatic shadows",
                "A detailed architectural visualization of the sketch as a wooden cabin in a misty forest, morning light."
             ],
             vi: [
                "render chân thực từ bản phác thảo, kiến trúc hiện đại, vật liệu kính và bê tông, ban ngày",
                "biến bản phác thảo thành một bức tranh màu nước, không khí mềm mại và mơ màng",
                "render công trình từ bản phác thảo theo phong cách brutalist, trời u ám, bóng đổ kịch tính",
                "Một bài diễn họa kiến trúc chi tiết của bản phác thảo, là một cabin gỗ trong rừng thông mờ sương, ánh sáng buổi sáng."
             ]
        },
        'architecture-design-pro': {
            en: [
                "A tropical modern villa in Bali, seamless indoor-outdoor living, infinity pool, lush vegetation, natural wood and stone materials, warm sunset lighting, photorealistic.",
                "A minimalist desert house in the style of Tadao Ando, using raw concrete and large glass panes, sharp shadows under a harsh midday sun, hyper-realistic.",
                "A neoclassical apartment building facade in Paris, with intricate wrought iron balconies, limestone walls, and mansard roofs, elegant street view, overcast day.",
                "A futuristic skyscraper with a twisting biomorphic structure, covered in vertical gardens, set in a dense urban cityscape of the future, cinematic wide shot."
            ],
            vi: [
                "Một biệt thự hiện đại nhiệt đới ở Bali, không gian sống trong nhà-ngoài trời liền mạch, hồ bơi vô cực, thảm thực vật tươi tốt, vật liệu gỗ tự nhiên và đá, ánh sáng hoàng hôn ấm áp, chân thực.",
                "Một ngôi nhà tối giản giữa sa mạc theo phong cách của Tadao Ando, sử dụng bê tông thô và các tấm kính lớn, bóng đổ sắc nét dưới ánh nắng gay gắt giữa trưa, siêu thực.",
                "Mặt tiền một tòa chung cư tân cổ điển ở Paris, với ban công sắt rèn tinh xảo, tường đá vôi, và mái mansard, góc nhìn đường phố thanh lịch, ngày u ám.",
                "Một tòa nhà chọc trời tương lai với cấu trúc sinh học xoắn, được bao phủ bởi các khu vườn thẳng đứng, đặt trong một cảnh quan đô thị sầm uất của tương lai, ảnh góc rộng điện ảnh."
            ]
        },
        'interior-design-pro': {
            en: [
                "A cozy Scandinavian living room interior, with light wood floors, a plush grey sofa, lots of natural light from large windows, and many green plants, soft ambient lighting.",
                "A luxurious Art Deco hotel lobby, featuring marble floors, geometric brass inlays, velvet armchairs, and a grand chandelier, dramatic cinematic lighting, photorealistic.",
                "A minimalist Japandi style bedroom, with a low-slung wooden bed, paper lanterns, and a neutral color palette of beige and charcoal, serene and tranquil atmosphere.",
                "An industrial-style kitchen with exposed brick walls, a stainless steel island, open shelving, and pendant lights, high-contrast, moody lighting."
            ],
            vi: [
                "Nội thất phòng khách Scandinavian ấm cúng, với sàn gỗ sáng màu, sofa xám sang trọng, nhiều ánh sáng tự nhiên từ cửa sổ lớn, và nhiều cây xanh, ánh sáng dịu nhẹ.",
                "Sảnh khách sạn Art Deco sang trọng, có sàn đá cẩm thạch, các chi tiết trang trí bằng đồng thau hình học, ghế bành nhung, và một chiếc đèn chùm lớn, ánh sáng điện ảnh kịch tính, chân thực.",
                "Một phòng ngủ tối giản phong cách Japandi, với giường gỗ thấp, đèn lồng giấy, và bảng màu trung tính gồm màu be và than, không khí thanh bình và tĩnh lặng.",
                "Một nhà bếp phong cách công nghiệp với tường gạch thô, đảo bếp bằng thép không gỉ, kệ mở, và đèn treo, ánh sáng tương phản cao, đầy tâm trạng."
            ]
        },
        'ai-smart-photo-edit': {
            en: [
                "Change the season to autumn, with golden leaves on the trees and a crisp atmosphere.",
                "Make the lighting look like a dramatic sunset, with long shadows and warm colors.",
                "Add a dense, mysterious fog to the landscape.",
                "Transform this daytime photo into a vibrant night scene with glowing city lights."
            ],
            vi: [
                "Thay đổi mùa thành mùa thu, với lá vàng trên cây và không khí trong lành.",
                "Làm cho ánh sáng trông giống như một buổi hoàng hôn đầy kịch tính, với bóng đổ dài và màu sắc ấm áp.",
                "Thêm một lớp sương mù dày đặc, bí ẩn vào cảnh quan.",
                "Biến bức ảnh ban ngày này thành một cảnh đêm sôi động với ánh đèn thành phố lấp lánh."
            ]
        },
        'freehand-sketch': {
            en: [
                "A loose, expressive charcoal sketch of a busy street market, focus on atmosphere.",
                "A precise blueprint drawing of a car engine, technical style, blue background.",
                "A minimalist ink line drawing of a cat sleeping, continuous line style.",
                "A rough pencil sketch of a mountain landscape, shading with cross-hatching."
            ],
            vi: [
                "Một bản phác thảo than chì phóng khoáng, biểu cảm về một khu chợ đường phố nhộn nhịp, tập trung vào không khí.",
                "Một bản vẽ kỹ thuật chính xác của động cơ ô tô, phong cách kỹ thuật, nền xanh.",
                "Một bản vẽ nét mực tối giản của một con mèo đang ngủ, phong cách nét liền.",
                "Một bản phác thảo chì thô về phong cảnh núi non, đánh bóng bằng kỹ thuật gạch chéo."
            ]
        }
    }
};

export const GUIDE_CONTENT: { [featureId: string]: { [lang in Language]: { title: string; steps: string[] } } } = {
    'layout-generator': {
        en: {
            title: "Page Layout Guide",
            steps: [
                "**1. Upload Your Content:** Use the 'Source Image(s)' uploader to add up to 12 images for your layout. Use the 'Client/User Logo' uploader for your brand mark.",
                "**2. Add Text:** Fill in the 'Project Title', 'Main Description', and 'Footer' fields with your desired text content.",
                "**3. Choose a Style:** Select a 'Layout Style' from the dropdown (e.g., 'Magazine Spread', 'Clean Grid'). This will guide the AI on how to arrange the elements.",
                "**4. Customize Colors:** Use the color pickers to select a 'Background Color' and 'Text Color' that match your project's branding.",
                "**5. Generate:** Click 'Generate'. The AI will create a single, cohesive presentation board image with all your images, logo, and text professionally arranged."
            ]
        },
        vi: {
            title: "Hướng dẫn Dàn trang",
            steps: [
                "**1. Tải lên Nội dung:** Sử dụng trình tải lên 'Ảnh nguồn' để thêm tối đa 12 ảnh cho bố cục của bạn. Sử dụng trình tải lên 'Logo Khách hàng/Người dùng' cho nhãn hiệu của bạn.",
                "**2. Thêm Văn bản:** Điền vào các trường 'Tên Dự án', 'Mô tả chính', và 'Chân trang' với nội dung văn bản bạn muốn.",
                "**3. Chọn Phong cách:** Chọn một 'Phong cách Dàn trang' từ menu thả xuống (ví dụ: 'Trang tạp chí', 'Lưới Gọn gàng'). Điều này sẽ hướng dẫn AI cách sắp xếp các yếu tố.",
                "**4. Tùy chỉnh Màu sắc:** Sử dụng các công cụ chọn màu để chọn 'Màu nền' và 'Màu chữ' phù hợp với thương hiệu dự án của bạn.",
                "**5. Tạo:** Nhấn 'Tạo'. AI sẽ tạo ra một hình ảnh bảng trình bày duy nhất, gắn kết với tất cả hình ảnh, logo và văn bản của bạn được sắp xếp một cách chuyên nghiệp."
            ]
        }
    },
    'concept-art': {
        en: {
            title: "Concept Art Guide",
            steps: [
                "**1. Describe Your Vision:** In the 'Prompt' box, write a detailed description of the concept you want to create. Be specific about the subject, setting, colors, and mood.",
                "**2. Choose Styles:** Select an 'Art Style' and an 'Architectural Style' from the dropdowns to guide the AI.",
                "**3. Add References (Optional):** Upload images to the 'Moodboard Reference' or 'Reference Images' to give the AI visual inspiration for style, color, or objects.",
                "**4. Set Parameters:** Adjust the 'Level of Detail', 'Aspect Ratio', and 'Image Quality' to control the final output.",
                "**5. Generate:** Hit the 'Generate' button and watch your concept come to life!"
            ]
        },
        vi: {
            title: "Hướng dẫn Concept Art",
            steps: [
                "**1. Mô tả Tầm nhìn của bạn:** Trong ô 'Mô tả', viết mô tả chi tiết về ý tưởng bạn muốn tạo. Cụ thể về chủ thể, bối cảnh, màu sắc và tâm trạng.",
                "**2. Chọn Phong cách:** Chọn một 'Phong cách nghệ thuật' và 'Phong cách Kiến trúc' từ các menu thả xuống để hướng dẫn AI.",
                "**3. Thêm Tham chiếu (Tùy chọn):** Tải lên hình ảnh vào 'Tham chiếu Moodboard' hoặc 'Ảnh tham chiếu' để cung cấp cho AI nguồn cảm hứng trực quan về phong cách, màu sắc hoặc đối tượng.",
                "**4. Đặt Thông số:** Điều chỉnh 'Mức độ chi tiết', 'Tỷ lệ' và 'Chất lượng Hình ảnh' để kiểm soát đầu ra cuối cùng.",
                "**5. Tạo:** Nhấn nút 'Tạo' và xem ý tưởng của bạn trở thành hiện thực!"
            ]
        }
    },
    'moodboard-generator': {
        en: { title: "Moodboard Generator Guide", steps: ["**1. Describe Theme:** Write the central theme for your moodboard in the prompt box.", "**2. Choose Style:** Select an overall style and describe your desired color palette.", "**3. Add Images (Optional):** Upload images to guide the AI's content and style.", "**4. Select Layout:** Choose the number of images and the layout style (Grid, Collage).", "**5. Generate:** Click 'Generate' to create a single moodboard image."] },
        vi: { title: "Hướng dẫn Tạo Moodboard", steps: ["**1. Mô tả Chủ đề:** Viết chủ đề trung tâm cho moodboard của bạn vào ô mô tả.", "**2. Chọn Phong cách:** Chọn một phong cách tổng thể và mô tả bảng màu bạn mong muốn.", "**3. Thêm Ảnh (Tùy chọn):** Tải lên hình ảnh để hướng dẫn nội dung và phong cách của AI.", "**4. Chọn Bố cục:** Chọn số lượng ảnh và kiểu bố cục (Lưới, Collage).", "**5. Tạo:** Nhấn 'Tạo' để tạo một ảnh moodboard duy nhất."] }
    },
    'image-prompt': {
        en: { title: "Creative Mixer Guide", steps: ["**1. Upload References:** Upload multiple images you want to blend under 'Reference Images'.", "**2. Describe Final Image:** Write a prompt describing the final output you envision.", "**3. Select Elements to Transfer:** Use the 'Transfer from Image(s)' toggles to choose what to copy: Composition, Color, Style, or Subject.", "**4. Adjust Influence:** Use the 'Image Influence' slider to control how strongly the images guide the result.", "**5. Generate:** Click 'Generate' to mix the concepts."] },
        vi: { title: "Hướng dẫn Hoà trộn Sáng tạo", steps: ["**1. Tải lên Tham chiếu:** Tải lên nhiều hình ảnh bạn muốn hòa trộn trong phần 'Ảnh tham chiếu'.", "**2. Mô tả Ảnh cuối cùng:** Viết mô tả về sản phẩm cuối cùng bạn hình dung.", "**3. Chọn Yếu tố để Chuyển giao:** Sử dụng các nút bật/tắt 'Chuyển giao từ Ảnh' để chọn những gì cần sao chép: Bố cục, Bảng màu, Phong cách, hoặc Chủ thể.", "**4. Điều chỉnh Ảnh hưởng:** Sử dụng thanh trượt 'Mức độ ảnh hưởng Ảnh' để kiểm soát mức độ ảnh hưởng của hình ảnh đến kết quả.", "**5. Tạo:** Nhấn 'Tạo' để hòa trộn các ý tưởng."] }
    },
    'image-variation': {
        en: { title: "Creative Variation Guide", steps: ["**1. Upload Image:** Upload a single source image.", "**2. Guide the Variation (Optional):** Write a prompt to give the AI hints, e.g., 'make it look like a watercolor painting'.", "**3. Adjust Strength:** Use the 'Variation Strength' slider. **1** is subtle, **3** is a major reinterpretation.", "**4. Generate:** Click 'Generate' to see different creative takes on your image."] },
        vi: { title: "Hướng dẫn Biến thể Sáng tạo", steps: ["**1. Tải lên Ảnh:** Tải lên một ảnh nguồn duy nhất.", "**2. Hướng dẫn Biến thể (Tùy chọn):** Viết mô tả để gợi ý cho AI, ví dụ: 'làm cho nó trông giống như một bức tranh màu nước'.", "**3. Điều chỉnh Mức độ:** Sử dụng thanh trượt 'Mức độ Biến thể'. **1** là thay đổi nhỏ, **3** là một sự diễn giải lại nghệ thuật lớn.", "**4. Tạo:** Nhấn 'Tạo' để xem các phiên bản sáng tạo khác nhau của hình ảnh của bạn."] }
    },
    'video-script-generator': {
        en: { title: "AI Scriptwriter Guide", steps: ["**1. Write Core Idea:** In the prompt, describe the main theme or subject of your video.", "**2. Add Visuals (Optional):** Upload images to give the AI visual inspiration.", "**3. Choose Quantity:** Select the 'Number of Scripts' you want the AI to suggest.", "**4. Generate:** Click 'Generate'. The AI will output a single image containing multiple script ideas, titles, and scene descriptions."] },
        vi: { title: "Hướng dẫn AI Kịch bản gia", steps: ["**1. Viết Ý tưởng chính:** Trong ô mô tả, hãy mô tả chủ đề chính của video của bạn.", "**2. Thêm Hình ảnh (Tùy chọn):** Tải lên hình ảnh để cung cấp cho AI nguồn cảm hứng trực quan.", "**3. Chọn Số lượng:** Chọn 'Số lượng Kịch bản' bạn muốn AI đề xuất.", "**4. Tạo:** Nhấn 'Tạo'. AI sẽ xuất ra một hình ảnh duy nhất chứa nhiều ý tưởng kịch bản, tiêu đề và mô tả cảnh."] }
    },
    'text-to-video': {
        en: { title: "Text to Video Guide", steps: ["**1. Write a Detailed Prompt:** Describe the scene, subject, and action you want in the video. Be cinematic!", "**2. Select Quality & Ratio:** Choose the video resolution and aspect ratio (e.g., Landscape 16:9 for YouTube).", "**3. Generate:** Click 'Generate'. **Note:** Video generation can take several minutes to complete."] },
        vi: { title: "Hướng dẫn Văn bản thành Video", steps: ["**1. Viết Mô tả Chi tiết:** Mô tả cảnh, chủ thể và hành động bạn muốn có trong video. Hãy viết theo phong cách điện ảnh!", "**2. Chọn Chất lượng & Tỷ lệ:** Chọn độ phân giải và tỷ lệ khung hình video (ví dụ: Ngang 16:9 cho YouTube).", "**3. Tạo:** Nhấn 'Tạo'. **Lưu ý:** Việc tạo video có thể mất vài phút để hoàn thành."] }
    },
    'image-to-video': {
        en: { title: "Image to Video Guide", steps: ["**1. Upload a Source Image:** Choose the image you want to animate.", "**2. Describe the Animation:** In the prompt, describe what should move. Be specific, e.g., 'make the clouds drift slowly from left to right', 'make the water ripple gently'.", "**3. Generate:** Click 'Generate'. Like text-to-video, this may take several minutes."] },
        vi: { title: "Hướng dẫn Ảnh thành Video", steps: ["**1. Tải lên Ảnh nguồn:** Chọn hình ảnh bạn muốn làm sinh động.", "**2. Mô tả Chuyển động:** Trong ô mô tả, hãy mô tả những gì nên chuyển động. Cụ thể, ví dụ: 'làm cho mây trôi chậm từ trái sang phải', 'làm cho mặt nước gợn sóng nhẹ nhàng'.", "**3. Tạo:** Nhấn 'Tạo'. Tương tự như văn bản thành video, quá trình này có thể mất vài phút."] }
    },
    'architectural-movie': {
        en: { title: "Architectural Movie Guide", steps: ["**1. Define the Scene:** Either upload a starting image or describe the base scene in the 'Core Subject & Style' prompt.", "**2. Add Keyframes:** Use the 'Keyframe Editor' to add scenes for your movie.", "**3. Describe Each Keyframe:** For each keyframe, write a prompt describing the camera movement or what should happen. E.g., 'slowly zoom in on the main entrance' or 'pan up to reveal the rooftop garden'.", "**4. Generate:** Click 'Generate' to create the cinematic video sequence."] },
        vi: { title: "Hướng dẫn Phim Kiến trúc", steps: ["**1. Xác định Cảnh:** Tải lên một hình ảnh bắt đầu hoặc mô tả cảnh cơ sở trong ô 'Chủ thể & Phong cách chính'.", "**2. Thêm Keyframe:** Sử dụng 'Trình chỉnh sửa Keyframe' để thêm các cảnh cho phim của bạn.", "**3. Mô tả Mỗi Keyframe:** Đối với mỗi keyframe, viết một mô tả về chuyển động của máy quay hoặc những gì sẽ xảy ra. Ví dụ: 'phóng to chậm vào lối vào chính' hoặc 'lia máy lên để lộ khu vườn trên sân thượng'.", "**4. Tạo:** Nhấn 'Tạo' để tạo chuỗi video điện ảnh."] }
    },
    '360-photo-tour': {
        en: { title: "360 Photo Tour Guide", steps: ["**1. Upload 360° Images:** In the Inspector Panel, use the 'Upload 360° Images' control to select one or more panoramic images.", "**2. View in Main Panel:** The interactive viewer will appear in the Main Panel.", "**3. Navigate:** Use the slider and 'Prev'/'Next' buttons at the bottom to switch between the different 360° photos you've uploaded."] },
        vi: { title: "Hướng dẫn Tham quan ảo 360", steps: ["**1. Tải ảnh 360°:** Trong Bảng điều khiển, sử dụng điều khiển 'Tải ảnh 360°' để chọn một hoặc nhiều ảnh toàn cảnh.", "**2. Xem ở Bảng chính:** Trình xem tương tác sẽ xuất hiện trong Bảng chính.", "**3. Điều hướng:** Sử dụng thanh trượt và các nút 'Trước'/'Sau' ở dưới cùng để chuyển đổi giữa các ảnh 360° khác nhau mà bạn đã tải lên."] }
    },
    'freehand-sketch': {
        en: { title: "Freehand Sketch Guide", steps: ["**1. Draw or Generate:** Use the toolbar to draw your sketch manually, OR use the 'Sketch Prompt' to describe what you want, and the AI will generate a base sketch for you.", "**2. Customize Tools:** Adjust the color and brush size in the toolbar.", "**3. Layer Over:** You can draw over the AI-generated sketch to refine it.", "**4. Continue:** When done, use 'Continue Creating' to turn your sketch into a polished image."] },
        vi: { title: "Hướng dẫn Phác thảo Tự do", steps: ["**1. Vẽ hoặc Tạo:** Sử dụng thanh công cụ để vẽ thủ công, HOẶC sử dụng 'Mô tả Phác thảo' để mô tả những gì bạn muốn, và AI sẽ tạo một bản phác thảo nền cho bạn.", "**2. Tùy chỉnh Công cụ:** Điều chỉnh màu sắc và kích thước cọ.", "**3. Vẽ đè:** Bạn có thể vẽ đè lên bản phác thảo do AI tạo ra để tinh chỉnh.", "**4. Tiếp tục:** Khi hoàn tất, sử dụng 'Tiếp tục Sáng tạo' để biến bản phác thảo thành một hình ảnh hoàn chỉnh."] }
    },
    'sketch-to-image': {
        en: {
            title: "Guide to Generating Images from Sketches",
            steps: [
                "**1. Upload Your Sketch:** Use the 'Source Image(s)' uploader to add one or more of your drawings. These can be hand sketches or digital line art.",
                "**2. Describe the Final Image:** In the 'Core Concept & Style' prompt box, describe the final image you want. For example, 'a photorealistic render of a modern wooden cabin'. the AI will combine your description with the shapes from your sketch.",
                "**3. Provide Style References (Optional):** Upload images under 'Reference Images' to show the AI the exact materials, colors, or artistic style you want it to apply to your sketch.",
                "**4. Lock Key Elements:** Use the 'Context Locks' to tell the AI what it must keep consistent from your sketch, such as the 'Subject' (the main shapes) and the 'Composition' (the layout).",
                "**5. Generate:** Click 'Generate'. the AI will interpret your drawing according to your text prompt and style references to create a detailed image."
            ]
        },
        vi: {
            title: "Hướng dẫn Tạo ảnh từ Bản phác thảo",
            steps: [
                "**1. Tải lên Bản phác thảo:** Sử dụng trình tải lên 'Ảnh nguồn' để thêm một hoặc nhiều bản vẽ của bạn. Đây có thể là bản phác thảo tay hoặc bản vẽ kỹ thuật số.",
                "**2. Mô tả Hình ảnh Cuối cùng:** Trong ô mô tả 'Ý tưởng & Phong cách', hãy mô tả hình ảnh cuối cùng bạn muốn. Ví dụ: 'một bản render chân thực của một cabin gỗ hiện đại'. AI sẽ kết hợp mô tả của bạn với các hình dạng từ bản phác thảo.",
                "**3. Cung cấp Tham chiếu Phong cách (Tùy chọn):** Tải lên hình ảnh trong phần 'Ảnh tham chiếu' để cho AI thấy chính xác vật liệu, màu sắc hoặc phong cách nghệ thuật bạn muốn áp dụng cho bản phác thảo của mình.",
                "**4. Khóa các Yếu tố Chính:** Sử dụng 'Khóa Bối cảnh' để yêu cầu AI giữ lại những gì từ bản phác thảo của bạn, chẳng hạn như 'Chủ thể' (các hình dạng chính) và 'Bố cục' (cách sắp xếp).",
                "**5. Tạo:** Nhấp vào 'Tạo'. AI sẽ diễn giải bản vẽ của bạn theo mô tả văn bản và các tham chiếu phong cách để tạo ra một hình ảnh chi tiết."
            ]
        }
    },
    'site-analysis': {
        en: { title: "Site Analysis Guide", steps: ["**1. Select Location:** In the Inspector Panel, click the 'Location' control. The map will appear in the Main Panel.", "**2. Pinpoint Site:** Click anywhere on the 2D map to move the pin to your desired location.", "**3. Analyze:** Click the 'Generate' button. The AI will perform a comprehensive analysis of the selected location and display a detailed report in the Inspector Panel."] },
        vi: { title: "Hướng dẫn Phân tích Địa điểm", steps: ["**1. Chọn Vị trí:** Trong Bảng điều khiển, nhấp vào điều khiển 'Vị trí'. Bản đồ sẽ xuất hiện trong Bảng chính.", "**2. Ghim Địa điểm:** Nhấp vào bất kỳ đâu trên bản đồ 2D để di chuyển ghim đến vị trí mong muốn của bạn.", "**3. Phân tích:** Nhấp vào nút 'Tạo'. AI sẽ thực hiện một phân tích toàn diện về vị trí đã chọn và hiển thị một báo cáo chi tiết trong Bảng điều khiển."] }
    },
    'site-design': {
        en: { title: "Site-Specific Design Guide", steps: ["**1. Upload Site Image:** Upload a map, satellite image, or photo of the site.", "**2. Select Area:** In the Main Panel, use the 'Rectangle' or 'Brush' tool to mask the specific area where you want the design to appear.", "**3. Describe Your Design:** In the 'Design Prompt', describe the building or landscape you want to generate.", "**4. Set Styles:** Choose the architectural style and other parameters.", "**5. Generate:** The AI will generate your design within the masked area, blending it with the site context."] },
        vi: { title: "Hướng dẫn Thiết kế trên Vị trí", steps: ["**1. Tải lên Ảnh khu đất:** Tải lên bản đồ, ảnh vệ tinh hoặc ảnh chụp khu đất.", "**2. Chọn Khu vực:** Trong Bảng chính, sử dụng công cụ 'Hình chữ nhật' hoặc 'Cọ' để tạo mặt nạ cho khu vực cụ thể mà bạn muốn thiết kế xuất hiện.", "**3. Mô tả Thiết kế của bạn:** Trong 'Mô tả Thiết kế', mô tả tòa nhà hoặc cảnh quan bạn muốn tạo.", "**4. Đặt Phong cách:** Chọn phong cách kiến trúc và các thông số khác.", "**5. Tạo:** AI sẽ tạo thiết kế của bạn trong khu vực đã tạo mặt nạ, hòa trộn nó với bối cảnh của khu đất."] }
    },
    'cava-mix': {
        en: { title: "Creative Composite Guide", steps: ["**1. Upload Base Image:** This is your main scene or background.", "**2. Upload Element Image:** This image contains the object, person, or texture you want to transfer.", "**3. Write Instruction:** Be very specific. Tell the AI what to take from the second image and where to put it in the first. E.g., 'Take the cat from the second image and place it on the sofa in the first image'.", "**4. Generate:** Click 'Generate' to create the composite image."] },
        vi: { title: "Hướng dẫn Hoà trộn Tổng hợp", steps: ["**1. Tải lên Ảnh Nền:** Đây là cảnh chính hoặc nền của bạn.", "**2. Tải lên Ảnh Nguồn:** Hình ảnh này chứa đối tượng, người hoặc kết cấu bạn muốn chuyển.", "**3. Viết Hướng dẫn:** Hãy thật cụ thể. Yêu cầu AI lấy gì từ ảnh thứ hai và đặt nó vào đâu trong ảnh đầu tiên. Ví dụ: 'Lấy con mèo từ ảnh thứ hai và đặt nó lên ghế sofa trong ảnh đầu tiên'.", "**4. Tạo:** Nhấn 'Tạo' để tạo ảnh ghép."] }
    },
    '2d-to-3d-perspective': {
        en: { title: "2D to 3D Perspective Guide", steps: ["**1. Upload Drawings:** Use the 'Floor Plan Images' control to upload your 2D plans or elevations. You can add plans for multiple floors.", "**2. Describe Concept:** In the prompt, describe the overall building concept (e.g., 'a modern sustainable villa').", "**3. Set Key Parameters:** Define the 'Number of Floors', 'Architectural Style', 'Roof Type', and primary 'Materials'.", "**4. Adjust Camera (Optional):** Fine-tune the camera height, focal length, and aperture for a specific photographic look.", "**5. Generate:** The AI will interpret your 2D inputs and create a photorealistic 3D perspective."] },
        vi: { title: "Hướng dẫn Phối cảnh 3D từ 2D", steps: ["**1. Tải lên Bản vẽ:** Sử dụng điều khiển 'Ảnh Mặt bằng Tầng' để tải lên các bản vẽ mặt bằng hoặc mặt đứng 2D của bạn. Bạn có thể thêm mặt bằng cho nhiều tầng.", "**2. Mô tả Ý tưởng:** Trong ô mô tả, hãy mô tả ý tưởng tổng thể của tòa nhà (ví dụ: 'một biệt thự bền vững hiện đại').", "**3. Đặt các Thông số Chính:** Xác định 'Số tầng', 'Phong cách Kiến trúc', 'Loại mái', và 'Vật liệu' chính.", "**4. Điều chỉnh Máy ảnh (Tùy chọn):** Tinh chỉnh chiều cao máy ảnh, tiêu cự và khẩu độ để có một cái nhìn nhiếp ảnh cụ thể.", "**5. Tạo:** AI sẽ diễn giải các đầu vào 2D của bạn và tạo ra một phối cảnh 3D chân thực."] }
    },
    'model-to-photoreal': {
        en: {
            title: "3D Model to Photoreal Guide",
            steps: [
                "**1. Upload Screenshot:** Upload a clean, untextured screenshot of your 3D model (often called a 'clay render'). An orthographic or perspective view is fine.",
                "**2. Describe the Render:** In the 'Rendering Prompt', describe the final image you want. Be specific about materials (e.g., 'raw concrete', 'dark wood panels'), lighting ('dramatic afternoon sun'), and the environment ('misty pine forest').",
                "**3. Select Styles & Parameters:** Use the controls to select an overall architectural style and adjust output parameters like aspect ratio.",
                "**4. Add Ambiance (Optional):** Use the 'Ambiance' section to quickly add time of day or weather effects to your prompt.",
                "**5. Generate:** Click 'Generate' to transform your 3D model screenshot into a photorealistic architectural visualization."
            ]
        },
        vi: {
            title: "Hướng dẫn Mô hình 3D sang Ảnh thực",
            steps: [
                "**1. Tải lên Ảnh chụp màn hình:** Tải lên một ảnh chụp màn hình sạch, chưa có vật liệu của mô hình 3D của bạn (thường được gọi là 'clay render'). Chấp nhận cả góc nhìn trực giao hoặc phối cảnh.",
                "**2. Mô tả Diễn họa:** Trong ô 'Mô tả Diễn họa', hãy mô tả hình ảnh cuối cùng bạn muốn. Cụ thể về vật liệu (VD: 'bê tông thô', 'tấm gỗ tối màu'), ánh sáng ('nắng chiều kịch tính'), và môi trường ('rừng thông mờ sương').",
                "**3. Chọn Phong cách & Thông số:** Sử dụng các điều khiển để chọn một phong cách kiến trúc tổng thể và điều chỉnh các thông số đầu ra như tỷ lệ khung hình.",
                "**4. Thêm Không khí (Tùy chọn):** Sử dụng phần 'Không khí' để nhanh chóng thêm các hiệu ứng thời gian trong ngày hoặc thời tiết vào mô tả của bạn.",
                "**5. Tạo:** Nhấn 'Tạo' để biến ảnh chụp màn hình mô hình 3D của bạn thành một bài diễn họa kiến trúc quang chuẩn."
            ]
        }
    },
    'layout-planner': {
        en: {
            title: "AI Layout Planner Guide",
            steps: [
                "**1. Select Layout Type:** Choose what you want to create: a 'Residential Floor Plan', 'Urban Master Plan', 'Landscape Design', or 'Traffic Layout'.",
                "**2. Describe Your Needs:** In the 'Layout Requirements' prompt, describe what you need. For a floor plan, list rooms and relationships. For an urban plan, describe zones, key buildings, and green spaces.",
                "**3. Add Style References (Optional):** Upload images under 'Reference Images' to show the AI the exact graphic style you like for your 2D plan.",
                "**4. Set Constraints:** For residential plans, use the 'Area', 'Bedrooms', and 'Bathrooms' controls. For other types, the AI will focus on your text prompt.",
                "**5. Generate:** Click 'Generate' to get your 2D layout."
            ]
        },
        vi: {
            title: "Hướng dẫn Trợ lý Bố cục AI",
            steps: [
                "**1. Chọn Loại Bố cục:** Chọn thứ bạn muốn tạo: 'Mặt bằng Nhà ở', 'Quy hoạch Tổng thể Đô thị', 'Thiết kế Cảnh quan', hoặc 'Sơ đồ Giao thông'.",
                "**2. Mô tả Nhu cầu:** Trong ô 'Yêu cầu Bố cục', mô tả những gì bạn cần. Đối với mặt bằng, liệt kê các phòng và mối quan hệ giữa chúng. Đối với quy hoạch đô thị, mô tả các khu chức năng, công trình chính, và không gian xanh.",
                "**3. Thêm Tham chiếu Phong cách (Tùy chọn):** Tải lên hình ảnh trong phần 'Ảnh tham chiếu' để cho AI thấy một phong cách đồ họa cụ thể mà bạn thích cho bản vẽ 2D của mình.",
                "**4. Đặt Ràng buộc:** Đối với mặt bằng nhà ở, sử dụng các điều khiển 'Diện tích', 'Phòng ngủ', và 'Phòng tắm'. Đối với các loại khác, AI sẽ tập trung vào mô tả văn bản của bạn.",
                "**5. Tạo:** Nhấn 'Tạo' để nhận bố cục 2D của bạn."
            ]
        }
    },
    'building-code-checker': {
        en: {
            title: "AI Compliance Check Guide",
            steps: [
                "**1. Upload Drawings:** Use the 'Source Image(s)' uploader to add one or more technical drawings (e.g., floor plans, elevations).",
                "**2. Specify Location:** In the 'Project Location' field, enter the precise location of the project (e.g., 'District 1, Ho Chi Minh City'). This is crucial for finding the correct local regulations.",
                "**3. Select Building Type:** Choose the correct category for your project from the 'Building Type' dropdown.",
                "**4. Focus the Analysis (Optional):** Use the main prompt to tell the AI what to focus on, such as 'fire safety' or 'parking requirements'.",
                "**5. Analyze:** Hit 'Generate'. The AI will search for relevant building codes and analyze your drawings, providing a report in the Inspector Panel."
            ]
        },
        vi: {
            title: "Hướng dẫn Kiểm tra Quy chuẩn AI",
            steps: [
                "**1. Tải lên Bản vẽ:** Sử dụng trình tải lên 'Ảnh nguồn' để thêm một hoặc nhiều bản vẽ kỹ thuật (VD: mặt bằng, mặt đứng).",
                "**2. Chỉ định Địa điểm:** Trong ô 'Địa điểm Dự án', nhập địa chỉ chính xác của dự án (VD: 'Quận 1, TP.HCM'). Điều này rất quan trọng để tìm đúng quy định địa phương.",
                "**3. Chọn Loại Công trình:** Chọn danh mục chính xác cho dự án của bạn từ menu 'Loại Công trình'.",
                "**4. Đặt Trọng tâm (Tùy chọn):** Sử dụng ô mô tả chính để yêu cầu AI tập trung vào các vấn đề cụ thể, như 'an toàn PCCC' hoặc 'yêu cầu về chỗ đậu xe'.",
                "**5. Phân tích:** Nhấn 'Tạo'. AI sẽ tìm kiếm các quy chuẩn xây dựng liên quan và phân tích bản vẽ của bạn, cung cấp một báo cáo trong Bảng điều khiển."
            ]
        }
    },
    'cost-estimation': {
        en: {
            title: "AI Cost Estimation Guide",
            steps: [
                "**1. Upload Drawings:** Use the 'Source Image(s)' uploader to add one or more technical drawings (floor plans, elevations, etc.). The more detail, the better.",
                "**2. Define Scope:** In the 'Project Scope & Requirements' prompt, describe the project and any specific details for the AI to consider (e.g., 'Assume mid-range materials', 'Exclude landscaping costs').",
                "**3. Set Key Parameters:** Use the controls to specify the 'Project Type', 'Gross Floor Area (GFA)', 'Number of Floors', and 'Project Location' (for local pricing).",
                "**4. Choose Quality & Currency:** Select the desired 'Material Quality Level' and the 'Currency' for the final estimate.",
                "**5. Generate:** Hit 'Generate'. The AI will analyze the drawings and your inputs to produce a detailed cost report, including charts and an itemized breakdown, in the Inspector Panel."
            ]
        },
        vi: {
            title: "Hướng dẫn Lập Dự toán AI",
            steps: [
                "**1. Tải lên Bản vẽ:** Sử dụng trình tải lên 'Ảnh nguồn' để thêm một hoặc nhiều bản vẽ kỹ thuật (mặt bằng, mặt đứng, v.v.). Càng chi tiết càng tốt.",
                "**2. Xác định Phạm vi:** Trong ô 'Phạm vi & Yêu cầu Dự án', mô tả dự án và bất kỳ chi tiết cụ thể nào để AI xem xét (VD: 'Giả định vật liệu hoàn thiện mức trung bình', 'Không bao gồm chi phí cảnh quan').",
                "**3. Đặt các Thông số Chính:** Sử dụng các điều khiển để chỉ định 'Loại Công trình', 'Tổng Diện tích Sàn (GFA)', 'Số tầng', và 'Địa điểm Dự án' (để tính đơn giá theo vùng).",
                "**4. Chọn Chất lượng & Tiền tệ:** Chọn 'Cấp độ Chất lượng Vật liệu' mong muốn và 'Đơn vị Tiền tệ' cho dự toán cuối cùng.",
                "**5. Tạo:** Nhấn 'Tạo'. AI sẽ phân tích các bản vẽ và dữ liệu đầu vào của bạn để tạo ra một báo cáo chi phí chi tiết, bao gồm biểu đồ và bảng phân tích từng hạng mục, trong Bảng điều khiển."
            ]
        }
    },
     '2d-to-2.5d-render': {
        en: { title: "2D to 2.5D Render Guide", steps: ["**1. Upload Drawings:** Upload one or more 2D drawings like plans or elevations.", "**2. Add Notes:** Write any specific rendering notes in the prompt (e.g., 'soft morning light').", "**3. Choose Style:** Select a 'Rendering Style' like 'Watercolor' or 'Photorealistic'.", "**4. Set Lighting:** Select the 'Shadow Direction' to define the main light source.", "**5. Generate:** The AI will add depth, texture, and shading to your 2D drawings."] },
        vi: { title: "Hướng dẫn Diễn họa 2D - 2.5D", steps: ["**1. Tải lên Bản vẽ:** Tải lên một hoặc nhiều bản vẽ 2D như mặt bằng hoặc mặt đứng.", "**2. Thêm Ghi chú:** Viết bất kỳ ghi chú diễn họa cụ thể nào trong ô mô tả (ví dụ: 'ánh sáng buổi sáng dịu nhẹ').", "**3. Chọn Phong cách:** Chọn một 'Phong cách Diễn họa' như 'Màu nước' hoặc 'Chân thực'.", "**4. Đặt Ánh sáng:** Chọn 'Hướng bóng đổ' để xác định nguồn sáng chính.", "**5. Tạo:** AI sẽ thêm chiều sâu, kết cấu và bóng đổ vào các bản vẽ 2D của bạn."] }
    },
    'ai-inpainting-editor': {
        en: { title: "AI Inpainting Editor Guide", steps: ["**1. Upload Image:** Upload the image you want to edit.", "**2. Mask Area:** Use the 'Brush' or 'Rectangle' tool to select the area you want to add, remove, or change.", "**3. Choose Mode:** Select an 'Inpainting Mode'.", "**4. Provide Input:** If using 'Generate from Text', write a prompt (e.g., 'a modern sofa'). If using 'Generate from Reference', upload a reference image.", "**5. Generate:** The AI will edit only the masked area based on your input."] },
        vi: { title: "Hướng dẫn Trình chỉnh sửa Inpainting AI", steps: ["**1. Tải lên Ảnh:** Tải lên hình ảnh bạn muốn chỉnh sửa.", "**2. Tạo Mặt nạ:** Sử dụng công cụ 'Cọ' hoặc 'Hình chữ nhật' để chọn khu vực bạn muốn thêm, xóa hoặc thay đổi.", "**3. Chọn Chế độ:** Chọn một 'Chế độ Inpainting'.", "**4. Cung cấp Đầu vào:** Nếu sử dụng 'Tạo từ Văn bản', hãy viết mô tả (ví dụ: 'một chiếc ghế sofa hiện đại'). Nếu sử dụng 'Tạo từ Tham chiếu', hãy tải lên một ảnh tham chiếu.", "**5. Tạo:** AI sẽ chỉ chỉnh sửa khu vực đã được tạo mặt nạ dựa trên đầu vào của bạn."] }
    },
    'ai-smart-photo-edit': {
        en: { title: "AI Smart Photo Edit Guide", steps: ["**1. Upload Image:** Upload the photo you want to modify.", "**2. Write Instruction:** In the prompt, give a clear command. E.g., 'change the color of the walls to light blue', 'make it look like it was taken on a rainy day'.", "**3. Select Area (Optional):** To limit the edit, use the 'Selection Tool' to mask the specific part of the image you want to change.", "**4. Generate:** Click 'Generate' to apply the edit."] },
        vi: { title: "Hướng dẫn Chỉnh sửa ảnh thông minh AI", steps: ["**1. Tải lên Ảnh:** Tải lên bức ảnh bạn muốn sửa đổi.", "**2. Viết Hướng dẫn:** Trong ô mô tả, đưa ra một lệnh rõ ràng. Ví dụ: 'thay đổi màu tường thành màu xanh nhạt', 'làm cho nó trông như được chụp vào một ngày mưa'.", "**3. Chọn Vùng (Tùy chọn):** Để giới hạn chỉnh sửa, sử dụng 'Công cụ chọn vùng' để tạo mặt nạ cho phần cụ thể của hình ảnh bạn muốn thay đổi.", "**4. Tạo:** Nhấn 'Tạo' để áp dụng chỉnh sửa."] }
    },
    'material-applicator': {
        en: {
            title: "Material Applicator Guide",
            steps: [
                "**1. Upload Base Image:** Upload the main image you want to edit.",
                "**2. Select Area:** Use the 'Brush' or 'Rectangle' tool to select the area where you want to apply a new material. The selected area will be highlighted.",
                "**3. Upload Material Image:** In the control panel, upload an image of the texture or material you want to apply (e.g., a photo of wood grain, marble, or brick).",
                "**4. Add Instructions (Optional):** In the 'Editing Instruction' box, you can give specific commands like 'apply to the floor, rotate 45 degrees' or 'make it look old and weathered'.",
                "**5. Generate:** Hit 'Generate'. the AI will apply the material from your second image onto the selected area of your first image, following your instructions."
            ]
        },
        vi: {
            title: "Hướng dẫn Áp vật liệu",
            steps: [
                "**1. Tải lên Ảnh gốc:** Tải lên hình ảnh chính bạn muốn chỉnh sửa.",
                "**2. Chọn Vùng:** Sử dụng công cụ 'Cọ vẽ' hoặc 'Chữ nhật' để chọn vùng bạn muốn áp vật liệu mới. Vùng đã chọn sẽ được tô sáng.",
                "**3. Tải lên Ảnh vật liệu:** Trong bảng điều khiển, tải lên hình ảnh của kết cấu hoặc vật liệu bạn muốn áp dụng (ví dụ: ảnh vân gỗ, đá cẩm thạch, hoặc gạch).",
                "**4. Thêm Hướng dẫn (Tùy chọn):** Trong ô 'Hướng dẫn Chỉnh sửa', bạn có thể đưa ra các lệnh cụ thể như 'áp lên sàn nhà, xoay 45 độ' hoặc 'làm cho nó trông cũ và phong hóa'.",
                "**5. Tạo:** Nhấn 'Tạo'. AI sẽ áp dụng vật liệu từ ảnh thứ hai của bạn vào vùng đã chọn của ảnh đầu tiên, theo hướng dẫn của bạn."
            ]
        }
    },
    'watermark-remover': {
        en: { title: "Watermark Remover Guide", steps: ["**1. Upload Image:** Upload an image containing a watermark, text, or logo.", "**2. Add Notes (Optional):** If the AI has trouble, help it by describing the watermark in the prompt, e.g., 'remove the text in the bottom right corner'.", "**3. Adjust Aggressiveness:** Use the slider to control how strongly the AI tries to remove artifacts.", "**4. Generate:** The AI will analyze the image and generate a version with the watermark removed."] },
        vi: { title: "Hướng dẫn Xóa Watermark", steps: ["**1. Tải lên Ảnh:** Tải lên một hình ảnh có chứa watermark, văn bản hoặc logo.", "**2. Thêm Ghi chú (Tùy chọn):** Nếu AI gặp khó khăn, hãy giúp nó bằng cách mô tả watermark trong ô mô tả, ví dụ: 'xóa văn bản ở góc dưới bên phải'.", "**3. Điều chỉnh Mức độ:** Sử dụng thanh trượt để kiểm soát mức độ AI cố gắng loại bỏ các chi tiết không mong muốn.", "**4. Tạo:** AI sẽ phân tích hình ảnh và tạo ra một phiên bản đã xóa watermark."] }
    },
    'sky-replacement': {
        en: { title: "Sky Replacement Guide", steps: ["**1. Upload Image:** Upload an image that has a visible sky.", "**2. Describe New Sky:** In the prompt, describe the sky you want, e.g., 'a dramatic stormy sky with lightning' or 'a clear night sky full of stars'.", "**3. Auto-Select or Manual:** The AI will try to detect the sky automatically. For tricky images, click 'AI Select Sky' or use the 'Manual Sky Selection' brush to paint over the sky area.", "**4. Generate:** The AI will replace the sky while trying to match the lighting of the original image."] },
        vi: { title: "Hướng dẫn Thay thế Bầu trời", steps: ["**1. Tải lên Ảnh:** Tải lên một hình ảnh có bầu trời rõ ràng.", "**2. Mô tả Bầu trời Mới:** Trong ô mô tả, hãy mô tả bầu trời bạn muốn, ví dụ: 'bầu trời bão tố kịch tính với sấm sét' hoặc 'bầu trời đêm trong vắt đầy sao'.", "**3. Tự động hoặc Thủ công:** AI sẽ cố gắng tự động phát hiện bầu trời. Đối với các hình ảnh phức tạp, nhấp vào 'AI Chọn Bầu trời' hoặc sử dụng cọ 'Chọn Bầu trời Thủ công' để tô lên khu vực bầu trời.", "**4. Tạo:** AI sẽ thay thế bầu trời và cố gắng điều chỉnh ánh sáng cho phù hợp với hình ảnh gốc."] }
    },
    'image-upscaling': {
        en: { title: "Image Upscaling Guide", steps: ["**1. Upload Image:** Upload a low-resolution or small image.", "**2. Select Factor:** Choose the 'Upscale Factor' (2x or 4x) to determine the final resolution.", "**3. Adjust Sharpening:** Set the 'Sharpening Level' to enhance details.", "**4. Generate:** The AI will generate a larger, more detailed version. A before/after slider will appear for comparison."] },
        vi: { title: "Hướng dẫn Nâng cấp ảnh", steps: ["**1. Tải lên Ảnh:** Tải lên một hình ảnh có độ phân giải thấp hoặc kích thước nhỏ.", "**2. Chọn Hệ số:** Chọn 'Hệ số nâng cấp' (2x hoặc 4x) để xác định độ phân giải cuối cùng.", "**3. Điều chỉnh Độ nét:** Đặt 'Mức độ làm nét' để tăng cường chi tiết.", "**4. Tạo:** AI sẽ tạo ra một phiên bản lớn hơn, chi tiết hơn. Một thanh trượt trước/sau sẽ xuất hiện để so sánh."] }
    },
    'style-transfer': {
        en: { title: "Style Transfer Guide", steps: ["**1. Upload Content Image:** Upload the main image whose content and composition you want to keep.", "**2. Upload Style Image(s):** Under 'Reference Images', upload one or more images whose artistic style you want to copy.", "**3. Write Content Prompt:** Write a prompt describing the subject matter of your content image (e.g., 'a portrait of a warrior').", "**4. Lock Context:** Use 'Context Locks' to ensure the AI preserves the 'Subject' and 'Composition' from your content image.", "**5. Generate:** The AI will redraw your content image in the style of your reference image(s)."] },
        vi: { title: "Hướng dẫn Chuyển đổi phong cách", steps: ["**1. Tải lên Ảnh Nội dung:** Tải lên hình ảnh chính mà bạn muốn giữ lại nội dung và bố cục.", "**2. Tải lên Ảnh Phong cách:** Trong phần 'Ảnh tham chiếu', tải lên một hoặc nhiều hình ảnh có phong cách nghệ thuật bạn muốn sao chép.", "**3. Viết Mô tả Nội dung:** Viết một mô tả về chủ thể của ảnh nội dung (ví dụ: 'chân dung một chiến binh').", "**4. Khóa Bối cảnh:** Sử dụng 'Khóa Bối cảnh' để đảm bảo AI giữ lại 'Chủ thể' và 'Bố cục' từ ảnh nội dung của bạn.", "**5. Tạo:** AI sẽ vẽ lại ảnh nội dung của bạn theo phong cách của (các) ảnh tham chiếu."] }
    },
    'consistent-angles': {
        en: { title: "Consistent Angles Guide", steps: ["**1. Upload Source Image:** Upload a single, clear image of your subject.", "**2. Write Base Prompt:** Describe the subject, e.g., 'a futuristic sports car, photorealistic'.", "**3. Add Angles to Batch:** Use the 'Multi-Angle Generation' tool in the Inspector Panel to select different camera angles (e.g., Front, Side, Low Angle). Add them to the batch.", "**4. Generate:** The AI will create a separate render for each angle in the batch, keeping the subject's design and style consistent across all images."] },
        vi: { title: "Hướng dẫn Góc chụp nhất quán", steps: ["**1. Tải lên Ảnh nguồn:** Tải lên một hình ảnh rõ ràng duy nhất về chủ thể của bạn.", "**2. Viết Mô tả Cơ bản:** Mô tả chủ thể, ví dụ: 'một chiếc xe thể thao tương lai, chân thực'.", "**3. Thêm Góc vào Hàng đợi:** Sử dụng công cụ 'Tạo nhiều góc chụp' trong Bảng điều khiển để chọn các góc máy ảnh khác nhau (ví dụ: Chính diện, Cạnh bên, Góc thấp). Thêm chúng vào hàng đợi.", "**4. Tạo:** AI sẽ tạo một bản render riêng cho mỗi góc trong hàng đợi, giữ cho thiết kế và phong cách của chủ thể nhất quán trên tất cả các hình ảnh."] }
    },
    'architecture-design-pro': {
        en: { title: "Architecture Design Pro Guide", steps: ["**1. Upload Drawings:** Start by uploading 2D plans, elevations, or sketches.", "**2. Describe Concept:** Write a prompt for the core idea of your design.", "**3. Select Key Parameters:** Choose the 'Building Type', 'Architectural Style', and 'Primary Materials'.", "**4. Lock Constraints:** Use 'Architectural Locks' to force the AI to follow your drawings. For example, toggle on **'Lock Dimensions & Massing'** to keep the building shape consistent.", "**5. Generate:** Create a professional architectural visualization."] },
        vi: { title: "Hướng dẫn Thiết kế Kiến trúc Pro", steps: ["**1. Tải lên Bản vẽ:** Bắt đầu bằng cách tải lên các bản vẽ 2D, mặt đứng hoặc bản phác thảo.", "**2. Mô tả Ý tưởng:** Viết mô tả cho ý tưởng cốt lõi của thiết kế của bạn.", "**3. Chọn các Thông số Chính:** Chọn 'Loại công trình', 'Phong cách Kiến trúc', và 'Vật liệu chủ đạo'.", "**4. Khóa Ràng buộc:** Sử dụng 'Khóa Kiến trúc' để buộc AI phải tuân theo bản vẽ của bạn. Ví dụ, bật **'Khóa Kích thước & Hình khối'** để giữ cho hình dạng tòa nhà nhất quán.", "**5. Tạo:** Tạo một bài diễn họa kiến trúc chuyên nghiệp."] }
    },
    'urban-planning-pro': {
        en: { title: "Urban & Landscape Planning Pro Guide", steps: ["**1. Upload Site Plan (Optional):** You can start with a map or site plan image.", "**2. Describe Vision:** Write a prompt describing the core vision for the development (e.g., 'a sustainable, pedestrian-friendly community').", "**3. Set Scale and Style:** Choose the 'Project Scale' (e.g., Modern Urban Area), 'Planning Style', and 'Key Elements' you want to include.", "**4. Generate:** The AI will create a high-level master plan visualization based on your inputs."] },
        vi: { title: "Hướng dẫn Thiết kế Quy hoạch & Cảnh quan Pro", steps: ["**1. Tải lên Mặt bằng (Tùy chọn):** Bạn có thể bắt đầu với một hình ảnh bản đồ hoặc mặt bằng khu đất.", "**2. Mô tả Tầm nhìn:** Viết mô tả về tầm nhìn cốt lõi cho khu quy hoạch (ví dụ: 'một cộng đồng bền vững, thân thiện với người đi bộ').", "**3. Đặt Quy mô và Phong cách:** Chọn 'Quy mô Dự án' (ví dụ: Quy hoạch Khu đô thị), 'Phong cách Quy hoạch', và 'Yếu tố chủ chốt' bạn muốn bao gồm.", "**4. Tạo:** AI sẽ tạo ra một diễn họa quy hoạch tổng thể cấp cao dựa trên các đầu vào của bạn."] }
    },
    'interior-design-pro': {
        en: { title: "Interior Design Pro Guide", steps: ["**1. Upload Floor Plan:** Upload a 2D floor plan of the space.", "**2. Describe Concept:** Write a prompt for the mood and style (e.g., 'a cozy and elegant living room').", "**3. Select Parameters:** Choose the 'Room Type', 'Design Style', and 'Color Palette'.", "**4. Specify Furniture (Optional):** You can guide the AI by describing a 'Key Furniture Piece'.", "**5. Generate:** Create a photorealistic interior render from your plan."] },
        vi: { title: "Hướng dẫn Thiết kế Nội thất Pro", steps: ["**1. Tải lên Mặt bằng:** Tải lên một mặt bằng 2D của không gian.", "**2. Mô tả Ý tưởng:** Viết mô tả về tâm trạng và phong cách (ví dụ: 'một phòng khách ấm cúng và thanh lịch').", "**3. Chọn Thông số:** Chọn 'Loại phòng', 'Phong cách Thiết kế', và 'Bảng màu'.", "**4. Chỉ định Nội thất (Tùy chọn):** Bạn có thể hướng dẫn AI bằng cách mô tả một 'Nội thất chủ chốt'.", "**5. Tạo:** Tạo một bản render nội thất chân thực từ mặt bằng của bạn."] }
    },
    'environmental-impact-analysis': {
        en: { title: "Environmental Impact Analysis Guide", steps: ["**1. Describe Design:** Provide a description of the project, including GFA, number of floors, and materials. You can also upload a design image.", "**2. Select Location:** Use the 'Site Location' picker to pinpoint the project's location on the map.", "**3. Analyze:** Click 'Generate'. The AI will search for local climate data and sustainability standards to create a detailed impact report in the Inspector Panel."] },
        vi: { title: "Hướng dẫn Phân tích Tác động Môi trường", steps: ["**1. Mô tả Thiết kế:** Cung cấp mô tả về dự án, bao gồm GFA, số tầng và vật liệu. Bạn cũng có thể tải lên một hình ảnh thiết kế.", "**2. Chọn Vị trí:** Sử dụng công cụ chọn 'Vị trí Khu đất' để xác định chính xác vị trí của dự án trên bản đồ.", "**3. Phân tích:** Nhấn 'Tạo'. AI sẽ tìm kiếm dữ liệu khí hậu địa phương và các tiêu chuẩn bền vững để tạo một báo cáo tác động chi tiết trong Bảng điều khiển."] }
    }
};