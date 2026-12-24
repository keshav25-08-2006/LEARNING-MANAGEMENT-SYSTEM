'use client';

import { QuizIntroduction } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Lightbulb, Target, Clock, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const difficultyConfig = {
  beginner: { label: 'Beginner', className: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' },
  intermediate: { label: 'Intermediate', className: 'bg-amber-500/10 text-amber-600 border-amber-500/20' },
  advanced: { label: 'Advanced', className: 'bg-red-500/10 text-red-600 border-red-500/20' },
};

interface QuizIntroProps {
  title: string;
  description?: string;
  duration?: number;
  intro?: QuizIntroduction | null;
  totalQuestions: number;
  totalMarks: number;
  onStart: () => void;
  isStarting?: boolean;
}

export function QuizIntro({
  title,
  description,
  duration,
  intro,
  totalQuestions,
  totalMarks,
  onStart,
  isStarting = false,
}: QuizIntroProps) {
  const diff = intro?.difficulty ? difficultyConfig[intro.difficulty] : null;
  const objectives = intro?.learningObjectives || [];
  const keyPoints = intro?.keyPoints || [];
  const timeLabel = intro?.estimatedTime || (duration ? `${duration} min` : 'Untimed');

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto space-y-6">
      <div className="text-center space-y-3">
        {diff && <Badge variant="outline" className={diff.className}>{diff.label}</Badge>}
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-muted-foreground">{intro?.topicSummary || description || 'Review the quiz details before you begin.'}</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Target className="h-5 w-5 text-violet-500" />
            <div>
              <p className="text-xs text-muted-foreground">Questions</p>
              <p className="text-lg font-bold">{totalQuestions}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            <div>
              <p className="text-xs text-muted-foreground">Total Marks</p>
              <p className="text-lg font-bold">{totalMarks}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Clock className="h-5 w-5 text-amber-500" />
            <div>
              <p className="text-xs text-muted-foreground">Duration</p>
              <p className="text-lg font-bold">{timeLabel}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {objectives.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Target className="h-4 w-4 text-violet-500" /> Learning Objectives
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <ul className="space-y-2">
              {objectives.map((obj, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                  {obj}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {keyPoints.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-500" /> Key Points to Remember
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <ul className="space-y-2">
              {keyPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-500/10 text-violet-600 text-xs font-bold">
                    {i + 1}
                  </span>
                  {pt}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-center pt-2">
        <Button
          size="lg"
          onClick={onStart}
          disabled={isStarting}
          className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white gap-2 px-8"
        >
          {isStarting ? 'Starting...' : 'Start Quiz'} <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
}
