import { GoogleGenAI, Type } from "@google/genai";
import { DesignRequest, DesignResult, Language } from '../types';

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const PLANNER_MODEL = 'gemini-3-flash-preview';
const RENDER_MODEL = 'gemini-2.5-flash-image';

interface ShoppingResult {
  designStyle: string;
  shoppingList: any[];
}

export const generateRoomDesign = async (
  request: DesignRequest,
  language: Language
): Promise<DesignResult> => {
  if (!apiKey) {
    throw new Error("API Key missing");
  }

  // --- Task 1: Shopping List & Style (Text Model with Search) ---
  // This runs FIRST to define what objects are actually in the room
  const shoppingTask = async (): Promise<ShoppingResult> => {
    
    // Define markets based on language to get relevant links
    const marketContext = language === 'IT' 
      ? 'Italy (search on Amazon.it, IKEA.it, Maisons du Monde, Westwing.it, Sklum.it)' 
      : 'US/Global (search on Amazon.com, Wayfair, IKEA.com, West Elm, Article)';

    const planningPrompt = `
      Act as a professional interior design procurement specialist.
      
      User Request:
      - Room Type: ${request.roomType}
      - Style/Description: ${request.description}
      - Budget: ${request.budget}
      ${request.image ? '- Context: User provided a reference photo.' : ''}

      TARGET LANGUAGE: ${language === 'IT' ? 'Italian' : 'English'}

      **MANDATORY STRICT RULES FOR SHOPPING LIST:**
      1. You **MUST** use the 'googleSearch' tool to find **REAL** products currently for sale.
      2. Target Market: ${marketContext}.
      3. **LINK STRATEGY**:
         - Provide a **SPECIFIC SEARCH URL** (e.g., 'https://www.amazon.it/s?k=...') instead of a direct product link to ensure availability.
      4. The price must be the actual price seen.
      5. **VISUAL CONSISTENCY**: In the 'description' field of each item, clearly describe its visual appearance (color, material, shape) so it can be rendered later.
      6. **TRANSLATION**: 
         - **Design Style**: Must be in ${language === 'IT' ? 'Italian' : 'English'}.
         - **Product Name**: Must be in ${language === 'IT' ? 'Italian' : 'English'}.
         - **Description**: Must be in ${language === 'IT' ? 'Italian' : 'English'}.

      Task:
      1. Search for 4-6 specific furniture/decor items that match the user's style and budget.
      2. Extract the Name, Price, and generate a **SAFE SEARCH LINK** for each.
      3. Define a creative "designStyle" name in ${language === 'IT' ? 'Italian' : 'English'}.
      4. Return the data in the specified JSON format.
    `;

    const planningParts: any[] = [{ text: planningPrompt }];

    // Pass image to planner for context if available
    if (request.image) {
      try {
          const [meta, data] = request.image.split(',');
          const mimeType = meta.split(':')[1].split(';')[0];
          planningParts.push({
              inlineData: { mimeType, data }
          });
      } catch (e) {
          console.warn("Failed to process image for planning", e);
      }
    }

    const planResponse = await ai.models.generateContent({
      model: PLANNER_MODEL,
      contents: { parts: planningParts },
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            designStyle: { type: Type.STRING },
            shoppingList: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: `Exact product name in ${language}` },
                  description: { type: Type.STRING, description: `Visual description in ${language}` },
                  estimatedPrice: { type: Type.STRING, description: "Actual price found" },
                  simulatedLink: { type: Type.STRING, description: "A robust SEARCH URL for this item on the retailer site." },
                }
              }
            }
          }
        }
      }
    });

    const planText = planResponse.text;
    if (!planText) throw new Error("No planning response");
    return JSON.parse(planText) as ShoppingResult;
  };

  // --- Task 2: Image Generation (Visuals) ---
  // This runs SECOND, using the items found in Task 1
  const imageTask = async (plan: ShoppingResult): Promise<string> => {
    
    // Extract visual details from the shopping list to force the image generator to use them
    const furnitureContext = plan.shoppingList
        .map(item => `- ${item.name}: ${item.description}`)
        .join('\n');

    const imagePrompt = `
      Professional architectural photography of a ${request.roomType}.
      Design Style: ${plan.designStyle}.
      User Requirement: ${request.description}.
      
      **MANDATORY FURNITURE TO FEATURE (Photorealistic integration):**
      The image MUST include representations of these specific real-world items:
      ${furnitureContext}

      Atmosphere: Photorealistic, 8k resolution, cinematic lighting, highly detailed textures, magazine quality.
      The furniture must look coherent and spatially accurate.
    `;

    const renderParts: any[] = [{ text: imagePrompt }];
    
    // Pass original image to renderer if available (e.g. for "restyle this room")
    if (request.image) {
      try {
          const [meta, data] = request.image.split(',');
          const mimeType = meta.split(':')[1].split(';')[0];
          renderParts.unshift({
              inlineData: { mimeType, data }
          });
      } catch (e) {
          // Ignore image if failed
      }
    }

    const imageResponse = await ai.models.generateContent({
      model: RENDER_MODEL,
      contents: { parts: renderParts },
      config: {
        imageConfig: {
            aspectRatio: "4:3"
        }
      }
    });

    let generatedImage = '';
    
    if (imageResponse.candidates?.[0]?.content?.parts) {
        for (const part of imageResponse.candidates[0].content.parts) {
            if (part.inlineData) {
                generatedImage = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                break;
            }
        }
    }

    if (!generatedImage) {
        throw new Error("No image generated");
    }
    return generatedImage;
  };

  // --- Execute Sequentially ---
  try {
    // Step 1: Find the actual products first
    const plan = await shoppingTask();

    // Step 2: Generate the image based on those products
    const generatedImage = await imageTask(plan);

    return {
        designStyle: plan.designStyle,
        shoppingList: plan.shoppingList,
        generatedImage: generatedImage
    };

  } catch (error) {
    console.error("Generation Error:", error);
    throw error;
  }
};

export const chatWithArredo = async (
  history: { role: 'user' | 'model', text: string }[],
  message: string,
  language: Language,
  currentContext: string
) => {
    if (!apiKey) return "API Key configuration error.";

    // Define market context for chat as well
    const marketContext = language === 'IT' 
      ? 'Italy (search on Amazon.it, IKEA.it, Maisons du Monde, Westwing.it, Sklum.it)' 
      : 'US/Global (search on Amazon.com, Wayfair, IKEA.com, West Elm, Article)';

    try {
        const chat = ai.chats.create({
            model: PLANNER_MODEL,
            config: {
                tools: [{ googleSearch: {} }],
                systemInstruction: `You are 'Arredo.io', a super friendly, encouraging, and simple interior design buddy for beginners.
                Current Language: ${language}.
                Context: ${currentContext}.
                Target Market for products: ${marketContext}.
                
                RULES:
                1. **TONE**: Be very brief, warm, and simple. Avoid technical jargon. Talk like a helpful friend.
                2. **REPLACEMENTS**: If the user asks to change or replace a furniture item, find a REAL alternative using 'googleSearch'. Provide Name, Price, and a SEARCH LINK.
                3. **PROMPT HELP (STRICT)**: If asked to help write a description or suggest a style (e.g. "Aiutami a scrivere", "Help me write", "Suggest a prompt"):
                   - You MUST provide **ONLY** the suggested prompt text enclosed in double asterisks (e.g. **Nordic style living room with oak wood and pastel colors**).
                   - Do NOT add specific advice on materials (unless part of the prompt).
                   - Do NOT explain why.
                   - Do NOT add introductory text.
                   - **JUST THE BOLD PROMPT**.

                Keep your answers short and sweet!`,
            },
            history: history.map(h => ({
                role: h.role,
                parts: [{ text: h.text }]
            }))
        });

        const result = await chat.sendMessage({ message });
        return result.text;
    } catch (error) {
        console.error("Chat Error:", error);
        return language === 'IT' ? "Mi dispiace, ho avuto un problema momentaneo." : "I'm sorry, I encountered a temporary issue.";
    }
}