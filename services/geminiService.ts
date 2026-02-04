
import { GoogleGenAI, Type } from "@google/genai";
import { SmartParseResult, Category } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function parseGroceryInput(input: string): Promise<SmartParseResult> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Parse this grocery list input: "${input}". 
               Identify items, optional quantities, and categorize each into one of: Produce, Dairy, Bakery, Meat, Pantry, Frozen, Cleaning, Hygiene, Snacks, Drinks, Other.
               Return only the JSON structured data.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                quantity: { type: Type.STRING },
                category: { 
                  type: Type.STRING,
                  enum: ['Produce', 'Dairy', 'Bakery', 'Meat', 'Pantry', 'Frozen', 'Cleaning', 'Hygiene', 'Snacks', 'Drinks', 'Other']
                }
              },
              required: ['name', 'category']
            }
          }
        },
        required: ['items']
      }
    }
  });

  try {
    return JSON.parse(response.text) as SmartParseResult;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    return { items: [{ name: input, category: 'Other' }] };
  }
}
