export enum Difficulty {
  BEGINNER = '초급',
  INTERMEDIATE = '중급',
  ADVANCED = '고급'
}

export enum Goal {
  WEIGHT_LOSS = '체중 감량',
  MUSCLE_GAIN = '근육 증가',
  ENDURANCE = '지구력 향상',
  FLEXIBILITY = '유연성 및 재활'
}

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
  restSeconds: number;
  notes?: string;
  completed?: boolean;
}

export interface WorkoutRoutine {
  id: string;
  title: string;
  date: string; // ISO Date string YYYY-MM-DD
  difficulty: Difficulty;
  goal: Goal;
  exercises: Exercise[];
  durationMinutes: number;
  caloriesBurnedEst: number;
  isCompleted: boolean;
}

export type NavigationTab = 'home' | 'calendar' | 'ai-coach' | 'profile';
