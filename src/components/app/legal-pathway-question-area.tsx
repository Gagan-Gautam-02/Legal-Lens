'use client';

import { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { askLegalPathwayQuestion, type Conversation } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { ChatPanel } from '@/components/app/chat-panel';

interface LegalPathwayQuestionAreaProps {
  userId: string;
  pathwayId: string;
  businessType: string;
  businessDescription: string;
  legalPathway: string;
  conversations?: Conversation[];
}

const PATHWAY_STARTER_QUESTIONS = [
  'Which business registration should I choose first?',
  'When is GST registration mandatory for this model?',
  'What contracts do I need before onboarding customers?',
  'How does the DPDP Act apply to my startup?',
];

export function LegalPathwayQuestionArea({
  userId,
  pathwayId,
  businessType,
  businessDescription,
  legalPathway,
  conversations = [],
}: LegalPathwayQuestionAreaProps) {
  const [isAnswering, setIsAnswering] = useState(false);
  const { toast } = useToast();

  const handleAsk = async (question: string): Promise<boolean> => {
    setIsAnswering(true);

    const result = await askLegalPathwayQuestion(
      businessType,
      businessDescription,
      legalPathway,
      question
    );

    if (result.error) {
      toast({
        variant: 'destructive',
        title: 'Unable to answer',
        description: result.error,
      });
      setIsAnswering(false);
      return false;
    }

    if (result.data) {
      try {
        await addDoc(
          collection(db, 'users', userId, 'legalPathways', pathwayId, 'conversations'),
          {
            question,
            answer: result.data.answer,
            createdAt: serverTimestamp(),
          }
        );
        setIsAnswering(false);
        return true;
      } catch (dbError) {
        console.error('Firestore pathway conversation write error:', dbError);
        toast({
          variant: 'destructive',
          title: 'History Error',
          description: 'Got an answer, but could not save it to conversation history.',
        });
      }
    }

    setIsAnswering(false);
    return false;
  };

  return (
    <ChatPanel
      title="Ask About Your Legal Pathway"
      subtitle="Follow up on registrations, compliance timelines, or required agreements."
      conversations={conversations}
      suggestedQuestions={PATHWAY_STARTER_QUESTIONS}
      isAnswering={isAnswering}
      onAsk={handleAsk}
    />
  );
}
