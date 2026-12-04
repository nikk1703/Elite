
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { WorkoutSuggestion, NutritionPlan, SupplementAnalysis, NutritionalAnalysis, GroundingSource } from "../types";

// Fixed: Correctly initialize GoogleGenAI using a named parameter and obtain the API key exclusively from process.env.API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeMetabolicIntake = async (input: string): Promise<NutritionalAnalysis> => {
  const model = 'gemini-3-flash-preview';
  const prompt = `Analyze the exact nutritional content of the following food intake: "${input}".
  Provide a precise breakdown of:
  1. Total Calories
  2. Macros (Protein, Carbs, Fats, and Fiber in grams)
  3. Micronutrients (Key vitamins and minerals like Vitamin C, D, B12, Iron, Zinc, etc.)
  4. A health score (1-100) based on nutrient density.
  5. A short AI verdict on the metabolic impact.`;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          foodName: { type: Type.STRING },
          calories: { type: Type.NUMBER },
          macros: {
            type: Type.OBJECT,
            properties: {
              protein: { type: Type.NUMBER },
              carbs: { type: Type.NUMBER },
              fats: { type: Type.NUMBER },
              fiber: { type: Type.NUMBER }
            },
            required: ["protein", "carbs", "fats", "fiber"]
          },
          micros: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                amount: { type: Type.STRING },
                benefit: { type: Type.STRING }
              },
              required: ["name", "amount", "benefit"]
            }
          },
          healthScore: { type: Type.NUMBER },
          verdict: { type: Type.STRING }
        },
        required: ["foodName", "calories", "macros", "micros", "healthScore", "verdict"]
      }
    }
  });

  // Fixed: Access response text using the '.text' property of GenerateContentResponse.
  return JSON.parse(response.text || '{}') as NutritionalAnalysis;
};

export const generateWorkoutPlan = async (
  goal: string, 
  experience: string, 
  splitType: string,
  duration: string,
  intensity: string
): Promise<WorkoutSuggestion> => {
  const model = 'gemini-3-flash-preview';
  const prompt = `Generate a high-performance 1-day workout plan based on:
  Goal: "${goal}"
  Experience Level: "${experience}"
  Intensity Level: "${intensity}"
  Workout Split/Type: "${splitType}"
  Target Duration: ${duration} minutes
  
  Instructions:
  - Tailor the volume (sets/reps) and rest periods to the "${intensity}" level.
  - Ensure the total volume fits within a ${duration} minute session.
  - Provide the output in a structured format with clear exercise names, sets, reps, and helpful coaching notes.`;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          exercises: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                sets: { type: Type.STRING },
                reps: { type: Type.STRING },
                notes: { type: Type.STRING }
              },
              required: ["name", "sets", "reps"]
            }
          },
          tips: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["title", "exercises", "tips"]
      }
    }
  });

  // Fixed: Access response text using the '.text' property of GenerateContentResponse.
  return JSON.parse(response.text || '{}') as WorkoutSuggestion;
};

export const generateNutritionPlan = async (
  goal: string, 
  diet: string, 
  calories: string,
  restrictions: string,
  budget: string
): Promise<NutritionPlan> => {
  const model = 'gemini-3-flash-preview';
  const prompt = `Generate a 1-day elite nutrition plan with extreme precision.
  Target Daily Calories: ${calories} kcal
  Primary Fitness Objective: "${goal}"
  Specific Diet Protocol: "${diet}"
  Financial Constraint/Budget Level: "${budget}"
  Dietary Restrictions/Allergies: "${restrictions || 'None'}"
  
  Instructions for AI:
  - If Diet is "Keto", ensure Carbs are < 5% of total calories.
  - If Diet is "High Protein", ensure Protein is > 35% of total calories.
  - If Budget is "Budget Friendly", prioritize affordable proteins like eggs, canned tuna, and legumes.
  - If Budget is "High-End" or "Luxury", include premium items like avocados, salmon, and organic poultry.
  - Match ingredients strictly to the "${budget}" tier.
  - Strictly avoid ingredients listed in restrictions.
  - Provide estimated macro breakdowns per meal.`;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          meals: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                time: { type: Type.STRING },
                ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                macros: {
                  type: Type.OBJECT,
                  properties: {
                    protein: { type: Type.STRING },
                    carbs: { type: Type.STRING },
                    fats: { type: Type.STRING },
                    calories: { type: Type.STRING }
                  },
                  required: ["protein", "carbs", "fats", "calories"]
                }
              },
              required: ["name", "time", "ingredients", "macros"]
            }
          },
          advice: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["title", "meals", "advice"]
      }
    }
  });

  // Fixed: Access response text using the '.text' property of GenerateContentResponse.
  return JSON.parse(response.text || '{}') as NutritionPlan;
};

export const analyzeSupplementLabel = async (imageBase64: string): Promise<SupplementAnalysis> => {
  const model = 'gemini-3-flash-preview'; 
  const imagePart = {
    inlineData: {
      data: imageBase64,
      mimeType: "image/jpeg",
    },
  };
  const textPart = {
    text: "Analyze this supplement label. Identify the product name, key ingredients, health warnings, and provide an AI verdict on its safety and effectiveness for high-performance athletes.",
  };

  const response: GenerateContentResponse = await ai.models.generateContent({
    model,
    contents: { parts: [imagePart, textPart] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          productName: { type: Type.STRING },
          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
          warnings: { type: Type.ARRAY, items: { type: Type.STRING } },
          rating: { type: Type.STRING, description: "Rating from 1-10" },
          aiVerdict: { type: Type.STRING }
        },
        required: ["productName", "ingredients", "warnings", "rating", "aiVerdict"]
      }
    }
  });

  // Fixed: Access response text using the '.text' property of GenerateContentResponse.
  return JSON.parse(response.text || '{}') as SupplementAnalysis;
};

export const searchSupplementInfo = async (query: string): Promise<SupplementAnalysis> => {
  const model = 'gemini-3-pro-preview'; 
  const prompt = `Search for and analyze the following supplement: "${query}". 
  Provide its key ingredients, health warnings, a performance rating (1-10), and an AI verdict.
  If the supplement doesn't exist, state so in the productName.`;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  // Fixed: Extract website URLs from groundingMetadata as per Search Grounding instructions.
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const sources: GroundingSource[] = groundingChunks
    .map((chunk: any) => chunk.web)
    .filter((web: any) => web && web.uri)
    .map((web: any) => ({
      title: web.title || 'Source',
      uri: web.uri,
    }));

  return {
    productName: query,
    ingredients: [], 
    warnings: [],
    rating: 'N/A',
    // Fixed: Access response text using the '.text' property.
    aiVerdict: response.text || "No analysis available.",
    sources
  };
};
