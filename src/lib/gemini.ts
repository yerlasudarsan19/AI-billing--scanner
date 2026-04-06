import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function resolveProductWithGemini(barcode: string) {
  try {
    // Fast resolution using flash-lite
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite-preview',
      contents: `You are a product database. Given the barcode "${barcode}", return a JSON object with the following fields: name (string), brand (string), category (string), estimatedPriceINR (number). If you don't know, make a highly educated guess based on the barcode format or return generic data. Return ONLY valid JSON.`,
      config: {
        responseMimeType: 'application/json',
      }
    });
    
    const text = response.text;
    if (text) {
      return JSON.parse(text);
    }
  } catch (error) {
    console.error("Gemini product resolution failed", error);
  }
  return null;
}

export async function generateInsights(cartItems: any[]) {
  try {
    // Complex task using pro with high thinking
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: `Analyze these shopping cart items and provide 3 short, actionable financial or health insights. Items: ${JSON.stringify(cartItems)}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini insights failed", error);
    return null;
  }
}

export async function searchProductInfo(productName: string) {
  try {
    // Search grounding using flash
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Find the latest average price and health rating for the product: ${productName}. Keep it brief.`,
      config: {
        tools: [{ googleSearch: {} }],
        toolConfig: { includeServerSideToolInvocations: true }
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini search failed", error);
    return null;
  }
}
