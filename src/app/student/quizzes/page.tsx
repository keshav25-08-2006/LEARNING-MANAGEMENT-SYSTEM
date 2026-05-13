'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { mockQuizzes } from '@/lib/mock-data';
import { HelpCircle, Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { QuizIntro } from '@/components/shared/quiz-intro';

export default function StudentQuizzesPage() {
  const [activeQuiz, setActiveQuiz] = useState<string | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showIntro, setShowIntro] = useState(false);

  const quiz = mockQuizzes.find((q) => q.id === activeQuiz);


  // Quiz Intro Screen
  if (showIntro && quiz && quiz.introduction) {
    return (
      <div>
        <PageHeader title="Quiz Preparation" description="Review before you begin">
          <Button variant="outline" onClick={() => { setShowIntro(false); setActiveQuiz(null); }}>Back to Quizzes</Button>
        </PageHeader>
        <QuizIntro title={quiz.title} intro={quiz.introduction} totalQuestions={quiz.totalQuestions} totalMarks={quiz.totalMarks} onStart={() => setShowIntro(false)} />
      </div>
    );
  }

  if (activeQuiz && quiz && !submitted) {
    const question = quiz.questions[currentQ];
    return (
      <div>
        <PageHeader title={quiz.title} description={`Question ${currentQ + 1} of ${quiz.questions.length}`}>
          <Button variant="outline" onClick={() => { setActiveQuiz(null); setCurrentQ(0); setAnswers({}); }}>Exit Quiz</Button>
        </PageHeader>
        <Progress value={((currentQ + 1) / quiz.questions.length) * 100} className="h-2 mb-6" />
        <motion.div key={currentQ} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <Card className="max-w-2xl mx-auto">
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-6">{question.question}</h3>
              <div className="space-y-3">
                {question.options.map((option, i) => (
                  <button key={i} onClick={() => setAnswers((p) => ({ ...p, [question.id]: i }))}
                    className={`w-full text-left p-4 rounded-lg border transition-all ${answers[question.id] === i ? 'border-violet-500 bg-violet-500/10' : 'hover:border-violet-500/50 hover:bg-muted/50'}`}>
                    <span className="text-sm">{option}</span>
                  </button>
                ))}
              </div>
              <div className="flex justify-between mt-6">
                <Button variant="outline" disabled={currentQ === 0} onClick={() => setCurrentQ((p) => p - 1)}>Previous</Button>
                {currentQ === quiz.questions.length - 1 ? (
                  <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white" onClick={() => { setSubmitted(true); toast.success('Quiz submitted!'); }}>Submit Quiz</Button>
                ) : (
                  <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white" onClick={() => setCurrentQ((p) => p + 1)}>Next <ArrowRight className="h-4 w-4 ml-1" /></Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (submitted && quiz) {
    const score = quiz.questions.reduce((acc, q) => acc + (answers[q.id] === q.correctAnswer ? q.marks : 0), 0);
    const passed = score >= quiz.passingMarks;
    return (
      <div>
        <PageHeader title="Quiz Results" />
        <Card className="max-w-md mx-auto text-center">
          <CardContent className="pt-8 pb-8">
            <CheckCircle2 className={`h-16 w-16 mx-auto mb-4 ${passed ? 'text-emerald-500' : 'text-red-500'}`} />
            <h2 className="text-2xl font-bold mb-2">{passed ? 'Congratulations!' : 'Try Again'}</h2>
            <p className="text-muted-foreground mb-4">You scored {score} out of {quiz.totalMarks}</p>
            <Badge className={passed ? 'bg-emerald-500' : 'bg-red-500'}>{passed ? 'PASSED' : 'FAILED'}</Badge>
            <Button variant="outline" className="mt-6 w-full" onClick={() => { setActiveQuiz(null); setCurrentQ(0); setAnswers({}); setSubmitted(false); }}>Back to Quizzes</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Quizzes" description="Take quizzes to test your knowledge" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockQuizzes.filter(q => q.status === 'active').map((quiz, i) => (
          <motion.div key={quiz.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Card className="hover:shadow-lg transition-all">
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-violet-500/10 flex items-center justify-center mb-2">
                  <HelpCircle className="h-5 w-5 text-violet-600" />
                </div>
                <CardTitle className="text-base">{quiz.title}</CardTitle>
                <p className="text-xs text-muted-foreground">{quiz.courseName}</p>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 text-xs text-muted-foreground mb-4">
                  <span>{quiz.totalQuestions} questions</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {quiz.duration} min</span>
                  <span>{quiz.totalMarks} marks</span>
                </div>
                <Button size="sm" className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white" onClick={() => { setActiveQuiz(quiz.id); setShowIntro(true); }}>
                  Start Quiz
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
