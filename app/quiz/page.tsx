import type { Metadata } from 'next';
import QuizClient from '@/components/QuizClient';

export const metadata: Metadata = {
  title: 'Kuis Kalibrasi Rasa Kopi',
  description:
    'Tentukan tingkat sangrai, keasaman, dan kekentalan favorit Anda agar sistem BeanVoyage menemukan biji kopi Nusantara terbaik.',
};

export default function QuizPage() {
  return <QuizClient />;
}
