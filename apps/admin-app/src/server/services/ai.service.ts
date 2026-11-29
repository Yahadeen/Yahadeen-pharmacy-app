export const FREE_GEMINI_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-2.5-flash',
  'gemini-3.5-flash-lite',
];

export class AIService {
  /**
   * Intelligently analyze prescription notes, order items, or customer inquiries using Gemini AI with fallback models
   */
  static async analyzeOrderTriage(notes?: string, itemsSummary?: string): Promise<{
    urgency: 'low' | 'medium' | 'high' | 'critical';
    summary: string;
    recommendations: string[];
  }> {
    if (!process.env.GEMINI_API_KEY) {
      return {
        urgency: 'medium',
        summary: 'Standard pharmacy order review.',
        recommendations: ['Verify prescription matching requested medicines.'],
      };
    }

    const prompt = `You are an expert AI clinical assistant for Yahadeen Pharmacy. Analyze this order with notes: "${notes || 'No customer notes'}" and items: "${itemsSummary || 'General medicines'}".
    Respond ONLY with valid JSON containing keys:
    - "urgency" ('low' | 'medium' | 'high' | 'critical')
    - "summary" (string summary of clinical/fulfillment focus)
    - "recommendations" (array of strings with pharmacist tips)`;

    for (const model of FREE_GEMINI_MODELS) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
            }),
          }
        );

        if (!res.ok) continue;

        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
          return JSON.parse(cleanJson);
        }
      } catch (err) {
        console.warn(`Gemini model ${model} failed, trying next fallback...`, err);
      }
    }

    return {
      urgency: 'medium',
      summary: 'Standard pharmacy order review.',
      recommendations: ['Verify prescription matching requested medicines.'],
    };
  }
}
