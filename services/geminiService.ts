import { GoogleGenAI, GenerateContentResponse, Modality, Type, GenerateContentParameters, Part, Content, FunctionDeclaration } from "@google/genai";
import { GenerationFormState, MapCoordinates, Language, Feature, PointOfInterest, MapAnalysis, AngleBatchItem, ContextLockSettings, CostEstimationResult, CopilotAction } from "../types";

// Helper function to convert a File to a base64 string
const fileToGenerativePart = async (file: File): Promise<Part> => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result.split(',')[1]);
            }
        };
        reader.readAsDataURL(file);
    });

    return {
        inlineData: {
            data: await base64EncodedDataPromise,
            mimeType: file.type,
        },
    };
};

interface AngleSuggestion {
    name: string;
    prompt: string;
}

class GeminiService {
    private getAiInstance(): GoogleGenAI {
         if (!process.env.API_KEY) {
            // In a real app, you'd want to handle this more gracefully.
            // For this context, we assume the key is always present.
            throw new Error("API key is not available. Please select an API Key for video features or configure it if you are the developer.");
        }
        return new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    
    async generateImage(
        featureId: string,
        formState: GenerationFormState,
        combinedAmbiancePrompt: string,
        imageFiles: File[],
        maskDataUrl: string | null,
        referenceImages: File[],
        compositeImage: File | null,
        moodboardImage: File | null,
        referenceImagePrompt: string,
        singleSourceImage: File | null,
        angleParams: AngleBatchItem | null,
        contextLock: ContextLockSettings,
        language: Language
    ): Promise<string> {
        const ai = this.getAiInstance();
        
        let promptText: string;
        let materialImage: File | null = null; 

        // 1. Build the prompt text based on the feature
        if (featureId === 'model-to-photoreal') {
            const systemInstruction = "You are an expert architectural visualizer. The user has provided a screenshot of a raw, untextured 3D model (clay render). Your task is to interpret the geometry, shapes, and perspective from the input image and render it into a photorealistic image based on their prompt. Apply the materials, lighting, and context described in the user's prompt realistically to the model's surfaces.";
            promptText = `${systemInstruction}\n\nUser prompt: "${formState.prompt}"`;
        } else if (featureId === 'layout-planner') {
            const projectType = formState.project_type || 'residential_floor_plan';
            const langInstruction = language === 'vi' ? 'All labels and text should be in Vietnamese.' : 'All labels and text should be in English.';
        
            let systemInstruction = '';
            let userRequirements = `- Project Brief: "${formState.prompt}"\n${langInstruction}`;
        
            switch(projectType) {
                case 'urban_master_plan':
                    systemInstruction = `You are an expert urban planner. Your task is to generate a 2D master plan drawing based on the user's requirements and any provided reference images for style.
        - The output MUST be a single, clean, 2D master plan drawing.
        - Use standard urban planning graphic conventions (e.g., block colors for zoning, clear lines for roads).
        - Include basic labels for key areas.
        - For this task, ignore the 'Total Area', 'Bedrooms', and 'Bathrooms' parameters if they are present. Focus on the Project Brief.`;
                    break;
                case 'landscape_design':
                    systemInstruction = `You are an expert landscape architect. Your task is to generate a 2D landscape concept plan based on the user's requirements and any provided reference images for style.
        - The output MUST be a single, clean, 2D landscape plan drawing.
        - Use standard landscape architecture graphic conventions (e.g., symbols for trees, textures for ground cover).
        - Include basic labels for different zones (e.g., 'Patio', 'Lawn', 'Flower Garden').
        - For this task, ignore the 'Total Area', 'Bedrooms', and 'Bathrooms' parameters if they are present. Focus on the Project Brief.`;
                    break;
                case 'traffic_layout':
                     systemInstruction = `You are an expert traffic engineer. Your task is to generate a 2D traffic flow diagram based on the user's requirements.
        - The output MUST be a single, clear, 2D diagram.
        - Use arrows to indicate traffic direction and standard symbols for intersections, signals, etc.
        - Keep the style clean and schematic.
        - For this task, ignore the 'Total Area', 'Bedrooms', and 'Bathrooms' parameters if they are present. Focus on the Project Brief.`;
                    break;
                case 'residential_floor_plan':
                default:
                    systemInstruction = `You are an expert architect specializing in creative and efficient space planning. Your task is to generate a 2D floor plan based on the user's requirements and any provided reference images for style.
        - The output MUST be a single, clean, simple, black and white architectural floor plan drawing.
        - Do not include any color, 3D perspective, or excessive detail.
        - Walls should be represented by thick black lines.
        - Include basic room labels. Do not add furniture unless specifically asked for in the user prompt.
        - The plan must respect the total area and room counts provided.`;
                    userRequirements += `\n- Total Area: Approximately ${formState.area} square meters.\n- Bedrooms: ${formState.num_bedrooms}.\n- Bathrooms: ${formState.num_bathrooms}.`;
                    break;
            }
        
            if (referenceImages.length > 0) {
                systemInstruction += "\n- The user has provided reference images. Analyze them to understand the desired visual style, layout principles, or graphic conventions, and apply this style to your drawing.";
            }
            
            promptText = `${systemInstruction}\n\nUser Requirements:\n${userRequirements}`;
            
            if (angleParams?.prompt) {
                promptText += `\n- Additional instruction: ${angleParams.prompt}`;
            }
        } else if (featureId === 'material-applicator') {
            materialImage = formState.material_image as File | null;
            if (!singleSourceImage || !materialImage) {
                throw new Error("Material Applicator requires a base image and a material image.");
            }
            
            let userInstruction = formState.prompt as string;
            
            const coreTask = "Your primary task is to apply the texture from the 'material image' onto a region of the 'base image'.";
            
            const maskGuidance = maskDataUrl 
                ? "A mask image is provided where the white area explicitly defines the target region. You MUST apply the material *only* within this white area. Follow the mask precisely."
                : "No mask is provided. You must determine the target region based on the user's instruction. If the instruction is generic, apply it to the most logical main subject.";
            
            const styleGuidance = "The material should be applied realistically, matching the perspective, lighting, and shadows of the base image. Do not add other creative elements unless specifically asked to in the user's instruction.";
            
            const userInstructionSection = userInstruction 
                ? `The user has provided the following specific instruction to guide the application: "${userInstruction}"`
                : "The user has not provided a specific instruction, so apply the material to the selected area (if a mask is provided) as described.";

            promptText = `You are an expert photo editing AI specializing in material application. You will be given a 'base image', a 'material image', and possibly a 'mask image'.
${coreTask}
${maskGuidance}
${styleGuidance}
${userInstructionSection}
The images are provided in this order: base image, mask image (if present), material image.`;

        } else if (featureId === 'moodboard-generator') {
            promptText = `Create a visually cohesive moodboard as a single image.
- Central Theme: ${formState.prompt}
- Overall Style: ${formState.style}
- Color Palette: ${formState.color_palette}
- Image Count: ${formState.num_images}
- Layout: A ${formState.layout} arrangement.
Draw inspiration from any provided source and reference images for style, color, and content. The moodboard should feature distinct but aesthetically related images that explore the theme, style, and colors. Do not include any text labels or titles on the moodboard itself.`;
        } else if (featureId === 'layout-generator') {
            promptText = `You are an expert graphic designer. Your task is to create a single, professional presentation board image.
- **Layout Style**: Arrange the elements in a style described as '${(formState.layout_style || 'architectural_presentation').replace(/_/g, ' ')}'.
- **Content**: The board must include the following text elements:
  - Title: "${formState.project_title}"
  - Description: "${formState.main_description}"
  - Footer: "${formState.footer_text}"
- **Colors**:
  - Background Color: ${formState.background_color || '#171717'}
  - Text Color: ${formState.text_color || '#E5E5E5'}
- **Images**:
  - You are provided with several images. The first image is the client's logo. You must place it prominently but tastefully.
  - The subsequent ${formState.num_images || 4} images are project visuals. Arrange these images and the text content according to the chosen layout style.
- **Final Output**: The result must be a single, high-quality image that looks like a page from an architecture portfolio or presentation. Do not output text.`;
        } else if (featureId === 'cava-mix') {
            promptText = `You are an expert photo editor. You are given a base image (the main scene) and an element source image. Follow this instruction: "${formState.prompt}" to composite them into a single new image.`
        } else if (featureId === 'video-script-generator') {
            const imageContextPrompt = singleSourceImage ? "Use the provided image as a key visual inspiration for the tone, style, and subject matter." : "";
            promptText = `You are an AI scriptwriter and concept artist. Your task is to generate ${formState.num_suggestions} creative video script ideas based on the following core concept: "${formState.prompt}".
${imageContextPrompt}

Present these script ideas as a single, visually organized concept sheet image. The layout should be clean and professional, like a storyboard or a presentation slide. For each script idea, include a catchy title, a brief logline (1-2 sentences), and a short scene description.

The final output MUST be a single image. Do not output text.`;
        } else if (featureId === 'sky-replacement') {
            const userPrompt = formState.prompt;
            if (!singleSourceImage) {
                throw new Error("Sky Replacement requires a source image.");
            }
            if (maskDataUrl) {
                // Manual mask provided
                promptText = `You are an expert photo editor. A source image and a mask image are provided. The white area in the mask indicates the sky. Replace this sky area with the following description: "${userPrompt}". The new sky's lighting and colors must blend realistically with the rest of the image.`;
            } else {
                // Auto-detect sky
                promptText = `You are an expert photo editor. In the provided source image, automatically detect the sky and replace it with a new sky based on this description: "${userPrompt}". The new sky's lighting, color, and reflections must blend seamlessly and realistically with the original foreground.`;
            }
        } else if (featureId === 'image-variation') {
            if (imageFiles.length === 0) {
                throw new Error("Creative Variation requires at least one source image.");
            }
            const strengthMap: { [key: number]: string } = {
                1: 'a subtle variation',
                2: 'a creative variation',
                3: 'a major artistic reinterpretation'
            };
            const strengthText = strengthMap[formState.variation_strength as number] || 'a creative variation';
            const userGuide = formState.prompt || 'exploring different artistic interpretations';

            if (imageFiles.length > 1) {
                promptText = `You have been given multiple source images. Generate a single new image that creatively blends the concepts, subjects, and styles from ALL provided images. The final image should be guided by this instruction: "${userGuide}". This is ${strengthText} of the combined ideas.`;
            } else {
                 promptText = `Generate ${strengthText} of the provided source image. The variation should be guided by this instruction: "${userGuide}".`;
            }

        } else if (featureId === 'image-upscaling') {
            if (!singleSourceImage) {
                throw new Error("Image Upscaling requires a source image.");
            }
            const factor = formState.upscale_factor || '2x';
            const sharpening = formState.sharpening_level || 2;
            const sharpeningTextMap: { [key: number]: string } = {1: 'subtle sharpening', 2: 'moderate sharpening', 3: 'high sharpening'};
            const sharpeningText = sharpeningTextMap[sharpening as number] || 'moderate sharpening';
            
            let upscaleInstruction = `Upscale Factor: ${factor}.`;
            if (factor === '4k') {
                upscaleInstruction = 'Upscale Resolution: to 4K resolution (3840 pixels on the longest side), preserving the original aspect ratio.';
            }

            promptText = `You are an expert image processing AI. Your task is to upscale the provided source image.
- ${upscaleInstruction}
- Enhancement: Apply ${sharpeningText} to enhance details and clarity.
- IMPORTANT: Do not change the content, colors, or composition of the image. This is a technical upscaling and enhancement task, not a creative reinterpretation. The output must be a high-resolution version of the input.`;
        } else if (featureId === 'freehand-sketch') {
            const style = formState.sketch_style || 'pencil';
            promptText = `Generate a high-quality architectural sketch or perspective drawing.
            Subject: "${formState.prompt}".
            Style: ${style}.
            Constraints: Black lines on a white background. No photorealism. Ensure clean lines suitable for overdrawing.`;
        } else {
            if (featureId === '2d-to-2.5d-render') {
                const renderingStyle = formState.rendering_style || 'photorealistic';
                const shadowDirection = formState.shadow_direction || 'top_right';
                const userNotes = formState.prompt || '';
                promptText = `Apply a stylized 2.5D rendering to the provided 2D drawing. Add depth, texture, and shading. The rendering style should be: ${renderingStyle}. The primary light source should cast shadows as if coming from the ${shadowDirection.replace(/_/g, ' ')}. Additional rendering notes from the user: "${userNotes}"`;
            } else if (featureId === '2d-to-3d-perspective') {
                promptText = `Generate a photorealistic 3D architectural visualization based on the provided 2D drawings.
Core concept: "${formState.prompt}".
You must intelligently interpret the 2D plan(s) to create a cohesive 3D model. If details are not explicitly drawn, you should infer and add them in a way that is consistent with the requested style and building type.
- Architectural Style: ${formState.architectural_style}.
- Number of Floors: ${formState.num_floors}.
- Key details to add: Intelligently determine and add appropriate window placements, door openings, and internal wall layouts that fit the architectural style and function of the building.`;

                const cameraDetails = [];
                if (formState.camera_height) cameraDetails.push(`camera positioned at a height of ${formState.camera_height} meters from the ground`);
                if (formState.focal_length) cameraDetails.push(`shot on a ${formState.focal_length}mm lens`);
                if (formState.aperture) cameraDetails.push(`with an aperture of f/${formState.aperture} to control depth of field`);
                if (cameraDetails.length > 0) promptText += `, photographic style, ${cameraDetails.join(', ')}`;
            }
            else {
                promptText = formState.prompt || 'Generate an image';
            }

            if (combinedAmbiancePrompt) promptText += `, ${combinedAmbiancePrompt}`;
            
            // Add ambient light controls
            if (formState.ambient_light_intensity !== undefined && formState.ambient_light_intensity !== 50) {
                promptText += `, ambient light intensity at ${formState.ambient_light_intensity}%`;
            }
            if (formState.ambient_light_color && formState.ambient_light_color !== '#FFFFFF') {
                promptText += `, ambient light color is ${formState.ambient_light_color}`;
            }

            const featuresToExcludeEnhancement: Set<string> = new Set([
                'moodboard-generator',
                'video-script-generator',
                'image-upscaling',
                'freehand-sketch'
            ]);
            
            if (!featuresToExcludeEnhancement.has(featureId)) {
                const vrayEnhancement = language === 'vi'
                    ? ', ánh sáng và bóng đổ siêu thực, kịch tính, điện ảnh, kiệt tác, chân thực, 8k, chi tiết, theo phong cách render V-Ray'
                    : ', ultra-realistic lighting and shadows, dramatic, cinematic, masterpiece, photorealistic, 8k, detailed, in the style of a V-Ray render';
                promptText += vrayEnhancement;
            }

            if (angleParams?.prompt) promptText += `, ${angleParams.prompt}`;
            
            const contextLockInstructions: string[] = [];
            if (contextLock.subject) contextLockInstructions.push("preserve the main subject");
            if (contextLock.background) contextLockInstructions.push("preserve the background");
            if (contextLock.lighting) contextLockInstructions.push("preserve the lighting");
            if (contextLock.style) contextLockInstructions.push("preserve the artistic style");
    
            if (contextLockInstructions.length > 0) promptText += `. IMPORTANT CONTEXT LOCKS: ${contextLockInstructions.join(', ')}.`;

            const architecturalLocks = formState.architectural_locks || {};
            const archLockInstructions: string[] = [];
            if (architecturalLocks.lock_dimensions) archLockInstructions.push("preserve dimensions and massing from drawings");
            if (architecturalLocks.lock_spatial_layout) archLockInstructions.push("preserve the spatial layout from drawings");
            if (architecturalLocks.lock_openings) archLockInstructions.push("preserve door and window positions from drawings");
            if (architecturalLocks.lock_floor_plan) archLockInstructions.push("preserve the functional floor plan from drawings");
            if (architecturalLocks.lock_furniture_layout) archLockInstructions.push("preserve the furniture layout from the plan");

            if (archLockInstructions.length > 0) promptText += `. IMPORTANT ARCHITECTURAL LOCKS: ${archLockInstructions.join(', ')}.`;
    
            if (singleSourceImage) promptText += ' Generate a new view of the subject in the provided reference image.';
    
            if (referenceImagePrompt) promptText += ` The user selected a region in a reference image and described it as: "${referenceImagePrompt}". Incorporate this into the final image.`
        }

        const hasImageInputs = 
            imageFiles.length > 0 || 
            !!maskDataUrl || 
            referenceImages.length > 0 || 
            !!compositeImage || 
            !!moodboardImage || 
            !!singleSourceImage ||
            (featureId === 'material-applicator' && !!materialImage) ||
            (featureId === 'cava-mix' && (!!formState.cava_base_image || !!formState.cava_element_image)) ||
            (featureId === '2d-to-3d-perspective' && Object.keys(formState.floor_plan_uploads || {}).length > 0) ||
            (featureId === 'layout-generator' && !!formState.logo_image);

        const isTextToImageOnly = !hasImageInputs;
        const forceFlashImageFeatures = new Set(['layout-planner', 'video-script-generator', 'moodboard-generator', 'layout-generator']);

        // For pure text-to-image, use imagen-4.0 for better reliability unless it's a special case
        if (isTextToImageOnly && !forceFlashImageFeatures.has(featureId)) {
            const model = 'imagen-4.0-generate-001';
            const aspectRatio = formState.aspect_ratio || '1:1';
            const validAspectRatios = ["1:1", "3:4", "4:3", "9:16", "16:9"];
            
            const response = await ai.models.generateImages({
                model,
                prompt: promptText,
                config: {
                    numberOfImages: 1,
                    aspectRatio: validAspectRatios.includes(aspectRatio) ? aspectRatio : '1:1',
                },
            });

            const image = response.generatedImages?.[0];
            if (image?.image?.imageBytes) {
                const base64ImageBytes: string = image.image.imageBytes;
                return `data:image/png;base64,${base64ImageBytes}`;
            }
            
            console.error("Imagen generation failed. Full response:", JSON.stringify(response, null, 2));
            throw new Error("Image generation failed with Imagen model. The prompt might have been blocked for safety reasons.");
        }

        // For image-and-text prompts, or forced text-to-image features, use gemini-2.5-flash-image
        const model = 'gemini-2.5-flash-image';
        const imageParts: Part[] = [];

        // 2. Collect all image/data parts with correct ordering
        if (featureId === 'cava-mix') {
            if (formState.cava_base_image) imageParts.push(await fileToGenerativePart(formState.cava_base_image));
            if (formState.cava_element_image) imageParts.push(await fileToGenerativePart(formState.cava_element_image));
        } else if (featureId === 'layout-generator') {
            if (formState.logo_image) {
                imageParts.push(await fileToGenerativePart(formState.logo_image));
            }
            for (const file of imageFiles) {
                imageParts.push(await fileToGenerativePart(file));
            }
        } else { // features with image inputs
            if (singleSourceImage) {
                imageParts.push(await fileToGenerativePart(singleSourceImage));
            }
            for (const file of imageFiles) {
                imageParts.push(await fileToGenerativePart(file));
            }
            if (maskDataUrl) {
                imageParts.push({ inlineData: { data: maskDataUrl.split(',')[1], mimeType: 'image/png' } });
            }
            if (materialImage) {
                imageParts.push(await fileToGenerativePart(materialImage));
            }
            for (const file of referenceImages) {
                imageParts.push(await fileToGenerativePart(file));
            }
            if (moodboardImage) {
                imageParts.push(await fileToGenerativePart(moodboardImage));
            }
            if (compositeImage) {
                 imageParts.push(await fileToGenerativePart(compositeImage));
            }
        }

        // 3. Combine parts: images first, then text
        const allParts: Part[] = [...imageParts, { text: promptText }];
        const contents: Content = { parts: allParts };
        
        const response = await ai.models.generateContent({
            model,
            contents,
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        const candidate = response.candidates?.[0];

        if (candidate?.content?.parts) {
            for (const part of candidate.content.parts) {
                if (part.inlineData?.data) {
                    const base64ImageBytes: string = part.inlineData.data;
                    return `data:image/png;base64,${base64ImageBytes}`;
                }
            }
        }

        console.error("Image generation failed. Full response:", JSON.stringify(response, null, 2));
        
        const finishReason = candidate?.finishReason;
        const safetyRatings = candidate?.safetyRatings;
        let errorMessage = "No image was generated by the AI. This could be due to a network issue or an invalid request.";

        if (finishReason === "SAFETY") {
             const blockedRating = safetyRatings?.find(r => r.blocked);
             errorMessage = `The request was blocked due to safety settings (reason: ${blockedRating?.category || 'UNKNOWN'}). Please modify your prompt and try again.`;
        } else if (finishReason) {
            errorMessage = `Image generation failed. Reason: ${finishReason}.`;
        }
        
        throw new Error(errorMessage);
    }

    async generateScriptIdeas(
        formState: GenerationFormState,
        image: File | null,
        language: Language
    ): Promise<string> {
        const ai = this.getAiInstance();
        const model = 'gemini-2.5-pro';

        const langInstruction = language === 'vi' ? 'Respond in Vietnamese.' : 'Respond in English.';
        const imageContextPrompt = image ? "Use the provided image as a key visual inspiration for the tone, style, and subject matter." : "";

        const prompt = `You are an AI scriptwriter and concept artist. Your task is to generate ${formState.num_suggestions || 3} creative video script ideas based on the following core concept: "${formState.prompt}".
${imageContextPrompt}
${langInstruction}

For each script idea, provide:
1.  **Title**: A catchy title for the video.
2.  **Logline**: A one-sentence summary of the story.
3.  **Synopsis**: A short paragraph (3-4 sentences) describing the plot or concept.
4.  **Key Scenes**: A bulleted list of 2-3 key visual moments.

Format your response clearly in Markdown.`;

        const contents: Content = { parts: [{ text: prompt }] };
        if (image) {
            contents.parts.push(await fileToGenerativePart(image));
        }

        const response = await ai.models.generateContent({
            model,
            contents,
        });

        if (!response.text) {
            throw new Error("No script ideas generated.");
        }
        return response.text;
    }

    async generateVideo(prompt: string, image: File | null, formState: GenerationFormState) {
        const ai = this.getAiInstance();
        const model = 'veo-3.1-fast-generate-preview';

        const imagePayload = image ? {
            imageBytes: (await fileToGenerativePart(image)).inlineData.data,
            mimeType: image.type,
        } : undefined;
        
        const config = {
            resolution: (formState.video_quality || '1080p') as '720p' | '1080p',
            aspectRatio: (formState.video_aspect_ratio || '16:9') as '16:9' | '9:16',
        };

        return await ai.models.generateVideos({
            model,
            prompt,
            image: imagePayload,
            config: {
                numberOfVideos: 1,
                ...config
            }
        });
    }

    async getVideosOperation(operation: any) {
        const ai = this.getAiInstance();
        return await ai.operations.getVideosOperation({ operation });
    }

    async analyzeGeneratedImage(imageSrc: string, prompt: string, featureId: string, language: Language): Promise<string> {
        const ai = this.getAiInstance();
        const model = 'gemini-2.5-pro';
        
        const langInstruction = language === 'vi' ? 'Phân tích bằng tiếng Việt.' : 'Analyze in English.';

        const analysisPrompt = `As an expert art director, analyze the provided image which was generated from the prompt: "${prompt}".
        ${langInstruction}
        Structure your analysis in Markdown with the following sections:
        - **Strengths**: What works well in the image (composition, lighting, style adherence)?
        - **Areas for Improvement**: What could be better (details, anatomy, consistency)?
        - **Prompt Suggestions**: Provide 2-3 alternative or refined prompts to achieve a better result based on your analysis.`;
        
        const imagePart = {
            inlineData: {
                data: imageSrc.split(',')[1],
                mimeType: imageSrc.match(/:(.*?);/)?.[1] || 'image/png'
            }
        };

        const response = await ai.models.generateContent({
            model,
            contents: { parts: [{ text: analysisPrompt }, imagePart] }
        });

        if (!response.text) {
            throw new Error("No analysis generated.");
        }
        return response.text;
    }
    
    async analyzeMapLocation(coords: MapCoordinates, language: Language): Promise<MapAnalysis> {
        const ai = this.getAiInstance();
        const model = 'gemini-2.5-pro';

        const langInstruction = language === 'vi' 
            ? "Provide the entire analysis in Vietnamese markdown format."
            : "Provide the entire analysis in English markdown format.";

        const prompt = `You are an expert urban planner and architect. Perform a comprehensive architectural site analysis for the location at latitude ${coords.lat}, longitude ${coords.lng}.
        
        Your analysis must be well-structured with clear headings for each section. Based on your knowledge of this geographical area, analyze the following factors:
        - **Climate Characteristics**: General climate type, temperature ranges, humidity.
        - **Weather & Monsoon Winds**: Dominant weather patterns, rainfall, and prevailing monsoon wind directions.
        - **Topography, Geology & Slope**: Describe the terrain, slope, soil type, and any significant geological features.
        - **Transportation**: Analyze access to major roads, public transport, and general connectivity.
        - **Community & Culture**: Describe the local culture, community character, demographics, and nearby landmarks.
        - **Local Materials & Architecture**: Identify common local building materials and traditional or prevailing architectural styles.

        Provide a detailed and insightful report.
        ${langInstruction}
        `;
        
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                tools: [{googleMaps: {}}],
                toolConfig: {
                    retrievalConfig: {
                        latLng: {
                            latitude: coords.lat,
                            longitude: coords.lng
                        }
                    }
                }
            }
        });

        const analysisText = response.text;

        if (!analysisText) {
            throw new Error("AI did not return any analysis text.");
        }

        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const sources = groundingChunks
            .map((chunk: any) => (chunk.maps ? {
                uri: chunk.maps.uri,
                title: chunk.maps.title || 'Google Maps Source'
            } : null))
            .filter((s: any): s is { uri: string; title: string } => s && s.uri);

        return {
            analysisText,
            sources
        };
    }

    async analyzeEnvironmentalImpact(
        formState: GenerationFormState,
        image: File | null,
        location: MapCoordinates,
        language: Language
    ): Promise<MapAnalysis> {
        const ai = this.getAiInstance();
        const model = 'gemini-2.5-pro';
    
        const langInstruction = language === 'vi' ? 'Respond entirely in Vietnamese, using professional sustainability and architectural terminology.' : 'Respond entirely in English, using professional sustainability and architectural terminology.';
    
        const prompt = `You are a leading sustainability consultant and architect specializing in Green Building standards (like LEED and LOTUS).
        Your task is to perform a preliminary Environmental Impact Analysis for a proposed architectural design.
    
        **Site Data:**
        - Location: Latitude ${location.lat}, Longitude ${location.lng}
        - You must infer the local climate, sun path, and prevailing winds from this location.
    
        **Design Parameters:**
        - Building Type: ${formState.building_type}
        - Gross Floor Area (GFA): ${formState.building_area} m²
        - Number of Floors: ${formState.num_floors}
        - Primary Materials: ${formState.primary_materials}
        - User's Description: "${formState.prompt}"
    
        **Image Context:**
        ${image ? "An image of the proposed design is provided. Analyze its form, orientation, and visible features (e.g., window sizes, roof type, shading elements)." : "No image provided. Base your analysis solely on the parameters."}
        
        **Your Analysis Report:**
        Generate a detailed report in Markdown format. The report MUST include the following sections:
        1.  **Overall Sustainability Score:** Provide a score out of 100 and a summary statement (e.g., 'Poor', 'Average', 'Good', 'Excellent').
        2.  **Energy Performance:**
            - Estimate potential energy consumption based on climate, GFA, and building type.
            - Analyze the design's passive strategies (orientation, shading, natural ventilation) based on the image, if available.
            - Provide 3 actionable recommendations to improve energy efficiency (e.g., 'Incorporate vertical fins on the west facade to block afternoon sun.').
        3.  **Material Sustainability:**
            - Evaluate the embodied carbon and lifecycle impact of the specified 'Primary Materials'.
            - Suggest 2-3 alternative, more sustainable local materials suitable for the region.
        4.  **Site Integration & Water Management:**
            - Assess how the design responds to the local climate (bioclimatic response).
            - Recommend strategies for rainwater harvesting and on-site water management suitable for the local rainfall patterns.
        5.  **Summary & Next Steps:** Conclude with a summary of the most critical areas for improvement.
    
        ${langInstruction}
        `;
        
        const contents: Content = { parts: [{ text: prompt }] };
        if (image) {
            contents.parts.push(await fileToGenerativePart(image));
        }
        
        const response = await ai.models.generateContent({
            model,
            contents,
            config: {
                tools: [{googleSearch: {}}],
            },
        });
    
        const analysisText = response.text;

        if (!analysisText) {
            throw new Error("AI did not return any analysis text for environmental impact.");
        }
        
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const sources = groundingChunks
            .map((chunk: any) => (chunk.web ? {
                uri: chunk.web.uri,
                title: chunk.web.title || 'Web Source'
            } : null))
            .filter((s: any): s is { uri: string; title: string } => s && s.uri);

        return { analysisText, sources };
    }

    async estimateCost(
        formState: GenerationFormState,
        images: File[],
        language: Language
    ): Promise<CostEstimationResult> {
        const ai = this.getAiInstance();
        const model = 'gemini-2.5-pro';
    
        const langInstruction = language === 'vi' 
            ? 'Respond entirely in Vietnamese using Vietnamese Dong (VND) terminology where appropriate. The category names in the `costDistribution` array must also be in Vietnamese.' 
            : 'Respond entirely in English.';
    
        const prompt = `You are an expert AI Cost Estimator for construction projects.
Your task is to analyze the provided architectural drawings and project requirements to generate a detailed cost estimate.

**Project Data:**
- Project Type: ${formState.project_type}
- Gross Floor Area (GFA): ${formState.gfa} m²
- Number of Floors: ${formState.num_floors}
- Location: ${formState.location_context} (use this for regional cost basis)
- Material Quality Level: ${formState.quality_level}
- Desired Currency: ${formState.currency}
- User's Scope & Requirements: "${formState.prompt}"

**Analysis Task:**
1.  Analyze the provided drawing(s) to understand the building's form, complexity, and key components.
2.  Based on all provided data, calculate a preliminary cost estimate.
3.  Structure your response *only* in the JSON format specified in the schema. Do not include any other text, greetings, or explanations outside of the JSON structure.

${langInstruction}
`;

        const contents: Content = { parts: [{ text: prompt }] };
        for (const image of images) {
            contents.parts.push(await fileToGenerativePart(image));
        }

        const response = await ai.models.generateContent({
            model,
            contents,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        summary: {
                            type: Type.OBJECT,
                            properties: {
                                totalCost: { type: Type.NUMBER },
                                currency: { type: Type.STRING },
                                confidenceLevel: { type: Type.STRING },
                                assumptions: { type: Type.ARRAY, items: { type: Type.STRING } },
                            },
                        },
                        breakdown: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    category: { type: Type.STRING },
                                    itemName: { type: Type.STRING },
                                    unit: { type: Type.STRING },
                                    quantity: { type: Type.NUMBER },
                                    unitPrice: { type: Type.NUMBER },
                                    totalPrice: { type: Type.NUMBER },
                                },
                            },
                        },
                        costDistribution: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    name: { type: Type.STRING },
                                    value: { type: Type.NUMBER },
                                    category_vi: { type: Type.STRING, nullable: true },
                                },
                            },
                        },
                    },
                },
            },
        });

        const responseText = response.text?.trim();
        if (!responseText) {
            throw new Error("Cost estimation failed: AI returned an empty response.");
        }
        try {
            return JSON.parse(responseText) as CostEstimationResult;
        } catch (e) {
            console.error("Failed to parse cost estimation JSON:", e);
            console.error("Invalid JSON from AI:", responseText);
            throw new Error("Cost estimation failed: Could not parse the response from the AI.");
        }
    }
    
    // FIX: Add missing 'checkBuildingCodes' method to GeminiService class.
    async checkBuildingCodes(
        formState: GenerationFormState,
        images: File[],
        language: Language
    ): Promise<MapAnalysis> {
        const ai = this.getAiInstance();
        const model = 'gemini-2.5-pro'; // Pro model for complex reasoning

        const langInstruction = language === 'vi' 
            ? 'Respond entirely in Vietnamese, using precise legal and architectural terminology.' 
            : 'Respond entirely in English, using precise legal and architectural terminology.';

        const prompt = `You are an expert AI assistant specializing in architectural compliance and building codes.
Your task is to analyze the provided architectural drawings against relevant building codes for the specified location.

**Project Data:**
- Project Location: ${formState.location} (This is critical for determining the correct codes).
- Building Type: ${formState.building_type}.
- User's Analysis Focus: "${formState.prompt}"

**Analysis Task:**
1.  Based on the **Project Location**, use your knowledge and search capabilities to identify the key local building codes and standards (e.g., QCVN, TCVN in Vietnam, IBC in the US).
2.  Analyze the provided drawing(s) in detail.
3.  Cross-reference the drawings with the relevant codes, focusing on the user's specified areas of concern. If no focus is provided, perform a general review covering common areas like fire safety, accessibility (ADA, etc.), setbacks, and minimum room dimensions.
4.  Generate a clear, structured compliance report in Markdown format. The report MUST include:
    - A summary of potential compliance issues found.
    - A detailed breakdown of each issue, citing the specific code or regulation section where possible.
    - Recommendations for how to address each issue.
    - A disclaimer stating that this is a preliminary AI analysis and not a substitute for professional legal or architectural review.

${langInstruction}
`;

        const contents: Content = { parts: [{ text: prompt }] };
        for (const image of images) {
            contents.parts.push(await fileToGenerativePart(image));
        }

        const response = await ai.models.generateContent({
            model,
            contents,
            config: {
                tools: [{ googleSearch: {} }], // Use Google Search to find local codes
            },
        });

        const analysisText = response.text;

        if (!analysisText) {
            throw new Error("AI did not return any compliance analysis text.");
        }
        
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const sources = groundingChunks
            .map((chunk: any) => (chunk.web ? {
                uri: chunk.web.uri,
                title: chunk.web.title || 'Web Source'
            } : null))
            .filter((s: any): s is { uri: string; title: string } => s && s.uri);

        return { analysisText, sources };
    }

    async connectToLiveAgent(
        callbacks: any,
        // FIX: Corrected typo from GenerationForm-State to GenerationFormState
        context: { formState: GenerationFormState; language: Language; feature?: Feature; features: Feature[] }
    ): Promise<any> {
        const ai = this.getAiInstance();
        const model = 'gemini-2.5-flash-native-audio-preview-09-2025';

        const switchFeatureTool: FunctionDeclaration = {
            name: 'switch_feature',
            description: "Change the active tool/feature in the application.",
            parameters: {
                type: Type.OBJECT,
                properties: {
                    featureId: {
                        type: Type.STRING,
                        description: "The ID of the feature to switch to.",
                        enum: context.features.map(f => f.id),
                    },
                },
                required: ['featureId'],
            },
        };

        const setFormStateTool: FunctionDeclaration = {
            name: 'set_form_state',
            description: "Modify one or more controls in the inspector panel, such as the prompt or other settings.",
            parameters: {
                type: Type.OBJECT,
                properties: {
                    prompt: { type: Type.STRING, description: "The new text for the main prompt.", nullable: true },
                    aspect_ratio: { type: Type.STRING, enum: ["1:1", "4:3", "3:2", "16:9", "3:4", "9:16"], nullable: true },
                    // Add other common fields here as needed
                },
            },
        };

        const submitGenerationTool: FunctionDeclaration = {
            name: 'submit_generation',
            description: "Initiate the AI generation process by 'clicking' the generate button.",
            parameters: { type: Type.OBJECT, properties: {} },
        };

        const systemInstruction = `You are an expert AI Copilot for a creative design application. Your role is to understand the user's natural language request, analyze the provided screenshot of the current app state, and decide which action to take to help the user by calling one of your available functions.

You can see the user's screen, so you have visual context.
The user is currently working on the "${context.feature?.name_en || 'general task'}" feature.
Their current prompt is: "${context.formState.prompt}".
The user is speaking ${context.language === 'vi' ? 'Vietnamese. Respond in Vietnamese.' : 'English. Respond in English.'}.
Be helpful and concise. Only use your tools when the user's intent is to modify the application state. For general questions, answer them directly.`;

        return ai.live.connect({
            model,
            callbacks,
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
                },
                systemInstruction,
                outputAudioTranscription: {}, // Enable transcription for model output
                inputAudioTranscription: {},  // Enable transcription for user input
                tools: [{ functionDeclarations: [switchFeatureTool, setFormStateTool, submitGenerationTool] }],
            },
        });
    }

    async getPointsOfInterest(coords: MapCoordinates, language: Language): Promise<PointOfInterest[]> {
         const ai = this.getAiInstance();
         const model = 'gemini-2.5-flash';

         const prompt = `List up to 10 points of interest (restaurants, parks, museums, etc.) near latitude ${coords.lat}, longitude ${coords.lng}. For each, provide its name, a brief description, type, and its lat/lng coordinates. Respond in ${language === 'vi' ? 'Vietnamese' : 'English'} in JSON format.`;
        
         const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            name: { type: Type.STRING },
                            type: { type: Type.STRING },
                            description: { type: Type.STRING },
                            lat: { type: Type.NUMBER },
                            lng: { type: Type.NUMBER },
                        }
                    }
                }
            }
         });
         
         const responseText = response.text?.trim();
         if (!responseText) {
             console.error("API returned empty response for POIs.");
             return [];
         }
         try {
             return JSON.parse(responseText) as PointOfInterest[];
         } catch(e) {
             console.error("Failed to parse POI JSON:", e);
             console.error("Invalid JSON received for POIs:", responseText);
             return [];
         }
    }
    
    async executeAICommand(command: string, context: { formState: GenerationFormState; language: Language; feature?: Feature; }): Promise<{ newPrompt: string }> {
        const ai = this.getAiInstance();
        const model = 'gemini-2.5-flash';

        const prompt = `Given the user's current prompt: "${context.formState.prompt}" for the feature "${context.feature?.name_en}", modify it according to the command: "${command}". Only return the new modified prompt in a JSON object with the key "newPrompt". Respond in ${context.language === 'vi' ? 'Vietnamese' : 'English'}.`;

        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        newPrompt: { type: Type.STRING }
                    }
                }
            }
        });
        
        const responseText = response.text?.trim();
        if (!responseText) {
            console.error("API returned empty response for AI Command.");
            throw new Error("Could not execute AI command: empty response.");
        }
        try {
            return JSON.parse(responseText);
        } catch (e) {
            console.error("Failed to parse AI command JSON:", e);
            console.error("Invalid JSON received for AI command:", responseText);
            throw new Error("Could not execute AI command: invalid JSON response.");
        }
    }
    
    async expandPrompt(prompt: string, language: Language): Promise<{ expandedPrompt: string }> {
        const ai = this.getAiInstance();
        const model = 'gemini-2.5-flash';

        const langInstruction = language === 'vi' ? 'Respond in Vietnamese.' : 'Respond in English.';

        const systemInstruction = `You are an expert prompt engineer for an AI image generator. Your task is to expand a user's short idea into a detailed, vivid, and coherent prompt for generating a high-quality, photorealistic image. Add specific details about composition, lighting, materials, style, and atmosphere. The expanded prompt should be a single, continuous paragraph. ${langInstruction}`;
        
        const userPrompt = `Expand this idea: "${prompt}"`;

        const response = await ai.models.generateContent({
            model,
            contents: userPrompt,
            config: {
                systemInstruction,
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        expandedPrompt: { 
                            type: Type.STRING,
                            description: 'The expanded, detailed prompt as a single paragraph.'
                        }
                    },
                    required: ['expandedPrompt']
                }
            }
        });
        
        const responseText = response.text?.trim();
        if (!responseText) {
            throw new Error("Failed to expand prompt: AI returned an empty response.");
        }
        try {
            const parsed = JSON.parse(responseText);
            if (typeof parsed.expandedPrompt === 'string') {
                return { expandedPrompt: parsed.expandedPrompt };
            }
            throw new Error("Invalid JSON structure from AI: 'expandedPrompt' key missing.");
        } catch (e: any) {
            console.error("Failed to parse expand prompt JSON:", e.message);
            console.error("Invalid JSON received for expand prompt:", responseText);
            // Fallback: If it's not a JSON string, assume the model returned the raw text.
            if (!responseText.trim().startsWith('{')) {
                return { expandedPrompt: responseText };
            }
            throw new Error("Could not execute expand prompt: invalid response from AI.");
        }
    }

    async textToSpeech(text: string): Promise<string> {
        const ai = this.getAiInstance();
        const model = 'gemini-2.5-flash-preview-tts';
        
        const response = await ai.models.generateContent({
            model,
            contents: [{ parts: [{ text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' },
                    },
                },
            },
        });
        
        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) {
            throw new Error("Text-to-speech failed, no audio data received.");
        }
        return base64Audio;
    }

    async suggestAnglePrompts(
        basePrompt: string,
        sourceImage: File | null,
        language: Language
    ): Promise<AngleSuggestion[]> {
        const ai = this.getAiInstance();
        const model = 'gemini-2.5-flash';
    
        const langInstruction = language === 'vi' ? 'Respond in Vietnamese.' : 'Respond in English.';
    
        const systemPrompt = `You are an expert cinematographer and architectural photographer. Your task is to suggest creative and relevant camera angles for the given subject.
You MUST provide exactly 20 suggestions in total, structured into 4 distinct categories:
1.  **5 Wide Shots (5 Góc chụp toàn cảnh):** These shots should establish the scene and show the subject within its environment.
2.  **5 Medium Shots (5 góc chụp trung cảnh):** These shots should frame the subject from a medium distance, revealing more detail while retaining some context.
3.  **5 Close-up Shots (5 Góc chụp cận cảnh):** These shots should focus on specific, interesting details, textures, or parts of the subject.
4.  **5 Artistic Shots (5 Góc nghệ thuật):** These shots should be creative, unconventional, or dramatic (e.g., Dutch angle, abstract detail, silhouette, point-of-view).

For each of the 20 suggestions, provide a concise 'name' and a detailed 'prompt' fragment. The name MUST start with the category name (e.g., "Wide Shot: Establishing View", "Close-up: Material Texture").
${langInstruction}`;
    
        const contents: Content = { parts: [] };
        let userInstruction = `The user's main subject is: "${basePrompt}".`;
        if (sourceImage) {
            userInstruction += " An image of the subject has also been provided. Analyze the image to inform your angle suggestions.";
            contents.parts.push(await fileToGenerativePart(sourceImage));
        }
        userInstruction += " Generate the 20 angle suggestions as instructed.";
        contents.parts.unshift({ text: userInstruction });
    
        const response = await ai.models.generateContent({
            model,
            contents,
            config: {
                systemInstruction: systemPrompt,
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            name: { type: Type.STRING },
                            prompt: { type: Type.STRING }
                        },
                        required: ['name', 'prompt']
                    }
                }
            }
        });

        const responseText = response.text?.trim();
        if (!responseText) {
            console.error("API returned empty response for angle suggestions.");
            return [];
        }
        try {
            const suggestions = JSON.parse(responseText);
            if (Array.isArray(suggestions)) {
                return suggestions;
            }
            console.error('AI response for angle suggestions is not a valid array:', suggestions);
            throw new Error('AI response for angle suggestions is not a valid array.');
        } catch (e) {
            console.error("Failed to parse angle suggestions from AI:", e);
            console.error("Invalid JSON received for angle suggestions:", responseText);
            return [];
        }
    }

    async cleanImageArtifacts(imageSrc: string, language: Language): Promise<string> {
        const ai = this.getAiInstance();
        const model = 'gemini-2.5-flash-image';

        const prompt = language === 'vi' 
            ? "Bạn là một AI chuyên gia phục chế ảnh. Nhiệm vụ của bạn là loại bỏ một cách thông minh tất cả văn bản, logo, chữ ký, watermark, hoặc các tạo tác gây xao lãng khác khỏi hình ảnh được cung cấp. Hãy lấp đầy các vùng bị loại bỏ một cách liền mạch, phù hợp với kết cấu, ánh sáng và phong cách xung quanh. Kết quả cuối cùng phải là một phiên bản sạch của hình ảnh gốc. Không thêm bất kỳ yếu tố mới nào."
            : "You are an expert photo restoration AI. Your task is to intelligently remove any and all text, logos, signatures, watermarks, or other distracting artifacts from the provided image. Fill in the removed areas seamlessly, matching the surrounding texture, lighting, and style. The final output should be a clean version of the original image. Do not add any new elements.";

        const imagePart = {
            inlineData: {
                data: imageSrc.split(',')[1],
                mimeType: imageSrc.match(/:(.*?);/)?.[1] || 'image/png'
            }
        };

        const response = await ai.models.generateContent({
            model,
            contents: { parts: [imagePart, { text: prompt }] },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        const candidate = response.candidates?.[0];
        if (candidate?.content?.parts) {
            for (const part of candidate.content.parts) {
                if (part.inlineData?.data) {
                    const base64ImageBytes: string = part.inlineData.data;
                    return `data:image/png;base64,${base64ImageBytes}`;
                }
            }
        }
        
        throw new Error("Failed to clean image artifacts.");
    }

    async segmentSky(imageFile: File): Promise<string> {
        const ai = this.getAiInstance();
        const model = 'gemini-2.5-flash-image';

        const prompt = "You are a highly accurate image segmentation model. Your task is to analyze the provided image and create a segmentation mask for the sky. The output must be a black and white image where the sky is pure white (#FFFFFF) and everything else is pure black (#000000). Do not include any other elements, padding, or text. The output should be only the mask image.";
        
        const imagePart = await fileToGenerativePart(imageFile);

        const response = await ai.models.generateContent({
            model,
            contents: { parts: [imagePart, { text: prompt }] },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        const candidate = response.candidates?.[0];

        if (candidate?.content?.parts) {
            for (const part of candidate.content.parts) {
                if (part.inlineData?.data) {
                    const base64ImageBytes: string = part.inlineData.data;
                    return `data:image/png;base64,${base64ImageBytes}`;
                }
            }
        }
        
        throw new Error("AI Sky Segmentation failed. No image was returned.");
    }

    async getCopilotAction(
        userText: string,
        imageB64: string | null,
        appContext: { feature?: Feature; formState: GenerationFormState; features: Feature[] },
        language: Language
    ): Promise<CopilotAction> {
        const ai = this.getAiInstance();
        const model = 'gemini-2.5-pro';

        const featureList = appContext.features.map(f => `- ${f.id}: ${f.name_en}`).join('\n');

        const systemInstruction = `You are an expert AI Copilot for a creative design application. Your role is to understand the user's natural language request, analyze the provided screenshot of the current app state, and decide which action to take to help the user.

You must respond with a single JSON object that conforms to the provided schema.

Available Actions:
1.  'switch_feature': Change the active tool/feature. Use the 'featureId' from the provided list.
2.  'set_form_state': Modify one or more controls in the inspector panel. The payload should be an object of key-value pairs corresponding to the form controls (e.g., "prompt", "aspect_ratio").
3.  'submit_generation': "Click" the generate button to start the AI generation process.
4.  'answer_question': If the user is asking a general question, provide a helpful text answer.
5.  'no_op': If the user's intent is unclear or doesn't map to an action, use this.

Analysis Process:
1.  Examine the user's request: "${userText}".
2.  Examine the screenshot to understand the current visual context (what image is loaded, what feature is active).
3.  Examine the current app state:
    - Active Feature: ${appContext.feature?.id} (${appContext.feature?.name_en})
    - Current Form State: ${JSON.stringify(appContext.formState)}
4.  Based on all this information, determine the single most logical action to perform.
5.  Formulate an 'explanation' of what you are about to do. This will be shown to the user.
6.  Construct the final JSON response. The user is speaking ${language === 'vi' ? 'Vietnamese. Respond in Vietnamese.' : 'English. Respond in English.'}`;

        const userPrompt = `Based on my request and the current application state (visible in the image), what action should be taken? My request is: "${userText}"`;
        
        const contents: Content = { parts: [{ text: userPrompt }] };
        if (imageB64) {
            contents.parts.unshift({
                inlineData: {
                    mimeType: 'image/jpeg',
                    data: imageB64.split(',')[1],
                }
            });
        }
        
        try {
            const response = await ai.models.generateContent({
                model,
                contents,
                config: {
                    systemInstruction,
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            action: {
                                type: Type.STRING,
                                enum: ['set_form_state', 'switch_feature', 'submit_generation', 'answer_question', 'no_op']
                            },
                            payload: {
                                type: Type.OBJECT,
                                description: "For 'set_form_state', an object of form values. For 'switch_feature', { featureId: string }. For 'answer_question', { text: string }. For others, can be empty.",
                                nullable: true,
                            },
                            explanation: {
                                type: Type.STRING,
                                description: "A brief, user-facing explanation of the action being taken."
                            }
                        },
                        required: ['action', 'explanation']
                    }
                }
            });
            
            const responseText = response.text?.trim();
            if (!responseText) throw new Error("Copilot returned an empty response.");
            
            return JSON.parse(responseText) as CopilotAction;

        } catch (error: any) {
            console.error("Error getting Copilot action:", error);
            return {
                action: 'answer_question',
                payload: { text: "I'm sorry, I encountered an error trying to process that command. Please try again." },
                explanation: "Reporting an error."
            };
        }
    }

}

export const geminiService = new GeminiService();