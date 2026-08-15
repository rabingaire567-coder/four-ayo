import type { CategoryId, ClassificationResult } from './types';
import { sampleItems, categories } from './data';

const keywordMap: { keywords: string[]; category: CategoryId }[] = [
  { keywords: ['peel', 'fruit', 'vegetable', 'food', 'organic', 'compost', 'banana', 'apple', 'rice', 'leftover', 'kera'], category: 'organic' },
  { keywords: ['plastic', 'bottle', 'pouch', 'polythene', 'wrapper', 'bag', 'milk', 'pet'], category: 'plastic' },
  { keywords: ['paper', 'newspaper', 'cardboard', 'carton', 'book', 'magazine', 'akhabar'], category: 'paper' },
  { keywords: ['glass', 'metal', 'can', 'tin', 'jar', 'aluminum', 'steel', 'iron', 'kach'], category: 'glass-metal' },
  { keywords: ['battery', 'hazardous', 'e-waste', 'electronic', 'phone', 'bulb', 'medicine', 'chemical', 'paint', 'byatri'], category: 'hazardous' },
];

export function classifyByText(text: string): ClassificationResult {
  const lower = text.toLowerCase().trim();
  let best: { category: CategoryId; score: number } | null = null;

  for (const { keywords, category } of keywordMap) {
    const score = keywords.reduce((acc, kw) => (lower.includes(kw) ? acc + 1 : acc), 0);
    if (score > 0 && (!best || score > best.score)) {
      best = { category, score };
    }
  }

  const matchedSample = sampleItems.find(
    (s) => lower.includes(s.name.toLowerCase()) || s.keywords.some((k) => lower.includes(k)),
  );

  if (matchedSample) {
    return {
      item: matchedSample.name,
      categoryId: matchedSample.category,
      confidence: matchedSample.confidence,
      source: 'text',
    };
  }

  if (best) {
    const conf = Math.min(95, 82 + best.score * 5);
    return {
      item: text.charAt(0).toUpperCase() + text.slice(1),
      categoryId: best.category,
      confidence: conf,
      source: 'text',
    };
  }

  return {
    item: text.charAt(0).toUpperCase() + text.slice(1),
    categoryId: 'organic',
    confidence: 62,
    source: 'text',
  };
}

export function classifyByImage(fileName: string): ClassificationResult {
  const lower = fileName.toLowerCase();
  const matched = sampleItems.find(
    (s) =>
      lower.includes(s.id) ||
      lower.includes(s.name.toLowerCase()) ||
      s.keywords.some((k) => lower.includes(k)),
  );

  if (matched) {
    return {
      item: matched.name,
      categoryId: matched.category,
      confidence: matched.confidence,
      source: 'image',
    };
  }

  const ext = lower.replace(/.*\./, '');
  return {
    item: 'Unknown item',
    categoryId: 'organic',
    confidence: 58,
    source: 'image',
  };
}

export function classifyBySample(sampleId: string): ClassificationResult {
  const sample = sampleItems.find((s) => s.id === sampleId);
  if (!sample) {
    return { item: 'Unknown item', categoryId: 'organic', confidence: 58, source: 'sample' };
  }
  return {
    item: sample.name,
    categoryId: sample.category,
    confidence: sample.confidence,
    source: 'sample',
  };
}

export function getCategory(id: CategoryId) {
  return categories.find((c) => c.id === id)!;
}

interface AIClassificationResponse {
  category: string;
  item: string;
  confidence: number;
  instruction: string;
  source: string;
  fallback?: boolean;
  error?: string;
}

export async function classifyWithAI(
  query: string,
  isImage: boolean,
): Promise<{ result: ClassificationResult; aiInstruction?: string; usedAI: boolean }> {
  const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/classify-waste`;
  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify(
        isImage ? { imageHint: query } : { item: query },
      ),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}) as Record<string, unknown>);
      if (errData?.fallback) {
        return {
          result: isImage ? classifyByImage(query) : classifyByText(query),
          usedAI: false,
        };
      }
      throw new Error(`AI request failed (${response.status})`);
    }

    const data: AIClassificationResponse = await response.json();

    if (data.fallback) {
      return {
        result: isImage ? classifyByImage(query) : classifyByText(query),
        usedAI: false,
      };
    }

    const result: ClassificationResult = {
      item: data.item || query,
      categoryId: data.category as CategoryId,
      confidence: data.confidence,
      source: isImage ? 'image' : 'text',
    };

    return { result, aiInstruction: data.instruction, usedAI: true };
  } catch {
    return {
      result: isImage ? classifyByImage(query) : classifyByText(query),
      usedAI: false,
    };
  }
}
