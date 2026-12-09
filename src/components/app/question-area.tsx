'use client';

import { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { answerQuestion, type Conversation } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { ChatPanel } from '@/components/app/chat-panel';

interface QuestionAreaProps {
  tosDocument: string;
  userId: string;
  analysisId: string;
  conversations?: Conversation[];
}

const TOS_STARTER_QUESTIONS = [
  'How is my personal data used or shared?',
  'Can the company terminate my account without notice?',
  'What happens if there is a legal dispute?',
  'Do I retain ownership of content I upload?',
];

export function QuestionArea({
  tosDocument,
  userId,
  analysisId,
  conversations = [],
}: QuestionAreaProps) {
  const [isAnswering, setIsAnswering] = useState(false);
  const { toast } = useToast();

  const handleAsk = async (question: string): Promise<boolean> => {
    setIsAnswering(true);

    const result = await answerQuestion(tosDocument, question);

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
          collection(db, 'users', userId, 'history', analysisId, 'conversations'),
          {
            question,
            answer: result.data.answer,
            createdAt: serverTimestamp(),
          }
        );
        setIsAnswering(false);
        return true;
      } catch (dbError) {
        console.error('Firestore conversation write error:', dbError);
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
      title="Ask About This Document"
      subtitle="Answers are grounded strictly in the document you submitted."
      conversations={conversations}
      suggestedQuestions={TOS_STARTER_QUESTIONS}
      isAnswering={isAnswering}
      onAsk={handleAsk}
    />
  );
}
