import { AIAnalysisResult } from '../types';

export interface GenerateCakeImageParams {
  prompt: string;
  imageSize?: '1K' | '2K' | '4K';
  aspectRatio?: '1:1' | '3:4' | '4:3' | '16:9';
  theme?: string;
  flavour?: string;
  shape?: string;
}

export async function generateCakeConcept(params: GenerateCakeImageParams): Promise<{ imageUrl: string; imageSize: string }> {
  const response = await fetch('/api/ai/generate-cake-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to generate cake design preview');
  }

  return response.json();
}

export async function getAIInscriptions(params: {
  occasion: string;
  recipient?: string;
  relationship?: string;
  theme?: string;
}): Promise<string[]> {
  try {
    const response = await fetch('/api/ai/cake-assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task: 'inscriptions', ...params }),
    });

    if (!response.ok) return [];
    const data = await response.json();
    return data.suggestions || [];
  } catch (err) {
    console.error('Error fetching inscriptions:', err);
    return [
      'Happy Birthday & Sweet Celebrations!',
      'Forever Together & Always In Love',
      'Cheers to Another Wonderful Year!',
      'Made with Love for You',
      'Celebrating Your Special Day'
    ];
  }
}

export async function analyzeUploadedCakeImage(imageBase64: string): Promise<AIAnalysisResult> {
  try {
    const response = await fetch('/api/ai/analyze-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64 }),
    });

    if (!response.ok) {
      throw new Error('Image analysis failed');
    }

    return await response.json();
  } catch (err) {
    console.warn('AI image analysis error:', err);
    return {
      detectedTheme: 'Custom Artisan Cake',
      style: 'Pastry Chef Bespoke Design',
      suggestedShape: 'Round',
      colorPalette: ['#f59e0b', '#ec4899', '#fef3c7'],
      recommendedFlavours: ['Belgian Chocolate Truffle', 'Red Velvet Cream Cheese', 'Vanilla Buttercream'],
      designHighlights: ['Custom layered finish', 'Intricate piping work', 'Signature bakery craftsmanship'],
      estimatedWeight: '1.0 kg - 1.5 kg',
      bakeryNotes: 'Our master cake decorator will handcraft this reference closely with edible pigments.'
    };
  }
}
