'use server';

import {
  analyzeRiskGaps,
  type AnalyzeRiskGapsOutput,
} from '@/ai/flows/analyze-risk-gaps';
import {
  answerQuestionsAboutToS,
  type AnswerQuestionsAboutToSOutput,
} from '@/ai/flows/answer-tos-questions';
import {
  identifyKeyClauses,
  type IdentifyKeyClausesOutput,
} from '@/ai/flows/identify-key-clauses';
import {
  summarizeTermsOfService,
  type SummarizeTermsOfServiceOutput,
} from '@/ai/flows/summarize-tos';
import {
  suggestLegalPathways,
  type SuggestLegalPathwaysOutput,
} from '@/ai/flows/suggest-legal-pathways';
import {
  answerLegalPathwayQuestion,
  type AnswerLegalPathwayQuestionOutput,
} from '@/ai/flows/answer-legal-pathways-questions';

export interface AnalysisResult {
  summary: SummarizeTermsOfServiceOutput;
  keyClauses: IdentifyKeyClausesOutput;
  riskGaps: AnalyzeRiskGapsOutput;
}

export interface Conversation {
  id: string;
  question: string;
  answer: string;
  createdAt: any;
}

export type {
  AnalyzeRiskGapsOutput,
  SuggestLegalPathwaysOutput,
  AnswerLegalPathwayQuestionOutput,
};

function formatAiError(error: unknown, fallback: string): string {
  const apiKey = process.env.GOOGLE_GENAI_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_google_gemini_api_key_here') {
    return 'Gemini API key is not configured. Set GOOGLE_GENAI_API_KEY in .env.local and restart the server.';
  }

  if (error instanceof Error && error.message) {
    if (error.message.includes('429') || error.message.toLowerCase().includes('quota')) {
      return 'Gemini API rate limit or quota exceeded. Please wait a moment and try again.';
    }
    if (error.message.includes('API_KEY_INVALID') || error.message.includes('401') || error.message.includes('403')) {
      return 'Gemini API key is invalid or unauthorized. Please check GOOGLE_GENAI_API_KEY in .env.local.';
    }
    return `${fallback} (${error.message})`;
  }

  return fallback;
}

export async function analyzeTos(
  tosDocument: string,
  language: string,
): Promise<{ data?: AnalysisResult; error?: string }> {
  if (!tosDocument || tosDocument.trim().length < 100) {
    return {
      error:
        'Please provide a Terms of Service document with at least 100 characters.',
    };
  }
  if (!language) {
    return { error: 'Please select a language for the analysis.' };
  }

  try {
    const [summary, keyClauses, riskGaps] = await Promise.all([
      summarizeTermsOfService({ termsOfService: tosDocument, language }),
      identifyKeyClauses({ tosDocument, language }),
      analyzeRiskGaps({ tosDocument, language }),
    ]);

    return { data: { summary, keyClauses, riskGaps } };
  } catch (e) {
    console.error('analyzeTos error:', e);
    return {
      error: formatAiError(
        e,
        'An unexpected error occurred during analysis. Please try again later.'
      ),
    };
  }
}

export async function answerQuestion(
  tosDocument: string,
  question: string,
): Promise<{ data?: AnswerQuestionsAboutToSOutput; error?: string }> {
  if (!question || question.trim().length === 0) {
    return { error: 'Please enter a question.' };
  }
  if (!tosDocument) {
    return { error: 'The document context is missing. Please start over.' };
  }

  try {
    const answer = await answerQuestionsAboutToS({ tosDocument, question });
    return { data: answer };
  } catch (e) {
    console.error('answerQuestion error:', e);
    return {
      error: formatAiError(
        e,
        'An error occurred while getting the answer. Please try again.'
      ),
    };
  }
}

export async function getLegalPathways(
  businessType: string,
  businessDescription: string,
): Promise<{ data?: SuggestLegalPathwaysOutput; error?: string }> {
  if (!businessType || !businessDescription) {
    return { error: 'Please provide both a business type and a description.' };
  }

  try {
    const data = await suggestLegalPathways({ businessType, businessDescription });
    return { data };
  } catch (e) {
    console.error('getLegalPathways error:', e);
    return {
      error: formatAiError(
        e,
        'An unexpected error occurred while generating legal pathways. Please try again later.'
      ),
    };
  }
}

export async function askLegalPathwayQuestion(
  businessType: string,
  businessDescription: string,
  legalPathway: string,
  question: string,
): Promise<{ data?: AnswerLegalPathwayQuestionOutput; error?: string }> {
  if (!question || question.trim().length === 0) {
    return { error: 'Please enter a question.' };
  }

  try {
    const answer = await answerLegalPathwayQuestion({
      businessType,
      businessDescription,
      legalPathway,
      question,
    });
    return { data: answer };
  } catch (e) {
    console.error('askLegalPathwayQuestion error:', e);
    return {
      error: formatAiError(
        e,
        'An error occurred while getting the answer. Please try again.'
      ),
    };
  }
}
