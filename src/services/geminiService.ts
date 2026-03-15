import { GoogleGenAI, Type } from '@google/genai';

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('Missing GEMINI_API_KEY');
  }

  return new GoogleGenAI({ apiKey });
}

export async function estimateFoodNutrition(foodQuery: string) {
  const ai = getAiClient();
  const prompt = `Estimate the nutritional information for the following food item or meal, assuming typical Indian preparation and portion sizes unless specified otherwise.
Food: "${foodQuery}"
Provide realistic estimates.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          foodName: { type: Type.STRING, description: 'Normalized name of the food (e.g., "2 Roti with Dal")' },
          calories: { type: Type.NUMBER, description: 'Total calories (kcal)' },
          protein: { type: Type.NUMBER, description: 'Total protein (grams)' },
          carbs: { type: Type.NUMBER, description: 'Total carbohydrates (grams)' },
          fat: { type: Type.NUMBER, description: 'Total fat (grams)' },
        },
        required: ['foodName', 'calories', 'protein', 'carbs', 'fat'],
      },
    },
  });

  const text = response.text;
  if (!text) throw new Error('Failed to generate nutrition info');
  return JSON.parse(text);
}

export async function estimateFoodNutritionFromImage(base64Image: string, mimeType: string) {
  const ai = getAiClient();
  const prompt = `Analyze this image of food (likely Indian cuisine). Identify the food items and estimate the nutritional information for the entire visible portion. Provide realistic estimates.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image,
            mimeType: mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    },
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          foodName: { type: Type.STRING, description: 'Normalized name of the food (e.g., "2 Roti with Dal")' },
          calories: { type: Type.NUMBER, description: 'Total calories (kcal)' },
          protein: { type: Type.NUMBER, description: 'Total protein (grams)' },
          carbs: { type: Type.NUMBER, description: 'Total carbohydrates (grams)' },
          fat: { type: Type.NUMBER, description: 'Total fat (grams)' },
        },
        required: ['foodName', 'calories', 'protein', 'carbs', 'fat'],
      },
    },
  });

  const text = response.text;
  if (!text) throw new Error('Failed to generate nutrition info from image');
  return JSON.parse(text);
}
