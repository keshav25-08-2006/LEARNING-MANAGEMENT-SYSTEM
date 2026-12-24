'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { ErrorState, getApiErrorMessage } from '@/components/shared/error-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { getQuizzes, startQuizAttempt, submitQuizAttempt } from '@/lib/api-service';
import { HelpCircle, Clock, CheckCircle2, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { QuizIntro } from '@/components/shared/quiz-intro';
import type { Quiz, QuizQuestion, QuizAttempt } from '@/types';

export default function StudentQuizzesPage() {
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [showIntro, setShowIntro] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizAttempt | null>(null);
  const qc = useQueryClient();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['student-quizzes'],
    queryFn: () => getQuizzes({ page: 1, pageSize: 50 }),
  });

  const startMutation = useMutation({
    mutationFn: (quizId: string) => startQuizAttempt(quizId),
    onSuccess: (payload) => {
      if (payload.questions.length === 0) {
        toast.error('This quiz has no questions yet.');
        return;
      }
      setQuestions(payload.questions);
      setCurrentQ(0);
      setAnswers({});
      setResult(null);
      setShowIntro(false);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to start quiz')),
  });

  const submitMutation = useMutation({
    mutationFn: () => submitQuizAttempt(selectedQuiz!.id, answers),
    onSuccess: (attempt) => {
      setResult(attempt);
      toast.success('Quiz submitted and graded!');
      qc.invalidateQueries({ queryKey: ['student-quizzes'] });
      qc.invalidateQueries({ queryKey: ['student-stats'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to submit quiz')),
  });

  const resetQuiz = () => {
    setSelectedQuiz(null);
    setShowIntro(false);
    setQuestions([]);
    setCurrentQ(0);
    setAnswers({});
    setResult(null);
  };

  if (selectedQuiz && showIntro) {
    return (
      <div>
        <PageHeader title="Quiz Preparation" description="Review before you begin">
          <Button variant="outline" onClick={resetQuiz}>Back to Quizzes</Button>
        </PageHeader>
        <QuizIntro
          title={selectedQuiz.title}
          description={selectedQuiz.description}
          duration={selectedQuiz.duration}
          intro={selectedQuiz.introduction}
          totalQuestions={selectedQuiz.totalQuestions}
          totalMarks={selectedQuiz.totalMarks}
          isStarting={startMutation.isPending}
          onStart={() => startMutation.mutate(selectedQuiz.id)}
        />
      </div>
    );
  }

  if (selectedQuiz && !result && questions.length > 0) {
    const question = questions[currentQ];
    const hasOptions = question.options && question.options.length > 0;
    return (
      <div>
        <PageHeader title={selectedQuiz.title} description={`Question ${currentQ + 1} of ${questions.length}`}>
          <Button variant="outline" onClick={resetQuiz}>Exit Quiz</Button>
        </PageHeader>
        <Progress value={((currentQ + 1) / questions.length) * 100} className="h-2 mb-6" />
        <motion.div key={question.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <Card className="max-w-2xl mx-auto">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between gap-2 mb-6">
                <h3 className="text-lg font-semibold">{question.question}</h3>
                <Badge variant="secondary">{question.marks} pts</Badge>
              </div>
              {hasOptions ? (
                <div className="space-y-3">
                  {question.options.map((option, i) => (
                    <button
                      type="button"
                      key={i}
                      onClick={() => setAnswers((p) => ({ ...p, [question.id]: option }))}
                      className={`w-full text-left p-4 rounded-lg border transition-all ${
                        answers[question.id] === option
                          ? 'border-violet-500 bg-violet-500/10'
                          : 'hover:border-violet-500/50 hover:bg-muted/50'
                      }`}
                    >
                      <span className="text-sm">{option}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <Input
                  placeholder="Type your answer..."
                  value={answers[question.id] || ''}
                  onChange={(e) => setAnswers((p) => ({ ...p, [question.id]: e.target.value }))}
                />
              )}
              <div className="flex justify-between mt-6">
                <Button variant="outline" disabled={currentQ === 0} onClick={() => setCurrentQ((p) => p - 1)}>
                  Previous
                </Button>
                {currentQ === questions.length - 1 ? (
                  <Button
                    className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
                    disabled={submitMutation.isPending}
                    onClick={() => submitMutation.mutate()}
                  >
                    {submitMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                    Submit Quiz
                  </Button>
                ) : (
                  <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white" onClick={() => setCurrentQ((p) => p + 1)}>
                    Next <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (result && selectedQuiz) {
    const score = result.score ?? 0;
    const passed = selectedQuiz.passingMarks > 0 ? score >= selectedQuiz.passingMarks : score > 0;
    return (
      <div>
        <PageHeader title="Quiz Results" />
        <Card className="max-w-md mx-auto text-center">
          <CardContent className="pt-8 pb-8">
            <CheckCircle2 className={`h-16 w-16 mx-auto mb-4 ${passed ? 'text-emerald-500' : 'text-red-500'}`} />
            <h2 className="text-2xl font-bold mb-2">{passed ? 'Congratulations!' : 'Keep Practicing'}</h2>
            <p className="text-muted-foreground mb-4">
              You scored {score} out of {selectedQuiz.totalMarks}
              {result.timeTaken ? ` in ${result.timeTaken}s` : ''}
            </p>
            <Badge className={passed ? 'bg-emerald-500' : 'bg-red-500'}>
              {passed ? 'PASSED' : 'FAILED'}
            </Badge>
            <Button variant="outline" className="mt-6 w-full" onClick={resetQuiz}>
              Back to Quizzes
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Quizzes" description="Take quizzes to test your knowledge" />
        <div className="flex items-center justify-center h-40">
          <Loader2 className="h-6 w-6 animate-spin text-violet-500" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div>
        <PageHeader title="Quizzes" description="Take quizzes to test your knowledge" />
        <ErrorState onRetry={() => refetch()} />
      </div>
    );
  }

  const quizzes = data?.data || [];

  return (
    <div>
      <PageHeader title="Quizzes" description="Take quizzes to test your knowledge" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {quizzes.map((quiz, i) => (
          <motion.div key={quiz.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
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
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {quiz.duration || '—'} min</span>
                  <span>{quiz.totalMarks} marks</span>
                </div>
                <Button
                  size="sm"
                  className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
                  onClick={() => {
                    setSelectedQuiz(quiz);
                    setShowIntro(true);
                  }}
                >
                  Start Quiz
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
        {quizzes.length === 0 && (
          <p className="col-span-3 text-center text-muted-foreground py-8">No quizzes available.</p>
        )}
      </div>
    </div>
  );
}
