import React, { useState, useEffect } from 'react';
import { ArrowLeft, Clock, Flame, Check, Play } from 'lucide-react';
import { WorkoutRoutine, Exercise } from '../types';
import { Button } from '../components/Button';

interface WorkoutDetailProps {
  workout: WorkoutRoutine;
  onBack: () => void;
  onUpdate: (updatedWorkout: WorkoutRoutine) => void;
}

export const WorkoutDetail: React.FC<WorkoutDetailProps> = ({ workout, onBack, onUpdate }) => {
  const [localWorkout, setLocalWorkout] = useState(workout);

  useEffect(() => {
      setLocalWorkout(workout);
  }, [workout]);

  const toggleExercise = (index: number) => {
    const updatedExercises = [...localWorkout.exercises];
    updatedExercises[index] = {
        ...updatedExercises[index],
        completed: !updatedExercises[index].completed
    };

    const allCompleted = updatedExercises.every(ex => ex.completed);

    const updated = {
        ...localWorkout,
        exercises: updatedExercises,
        isCompleted: allCompleted
    };

    setLocalWorkout(updated);
    onUpdate(updated);
  };

  return (
    <div className="bg-white min-h-screen flex flex-col">
      {/* Header with Image/Gradient */}
      <div className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white p-6 pt-8 pb-12 rounded-b-[2.5rem] shadow-xl relative z-10">
        <button onClick={onBack} className="absolute top-6 left-4 p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition">
          <ArrowLeft size={20} />
        </button>
        
        <div className="mt-8">
            <span className="inline-block px-2 py-1 bg-white/20 backdrop-blur-md rounded-lg text-xs font-medium mb-3 border border-white/10">
                {localWorkout.goal} • {localWorkout.difficulty}
            </span>
            <h1 className="text-2xl font-bold mb-4 leading-tight">{localWorkout.title}</h1>
            
            <div className="flex space-x-6 text-indigo-100 text-sm">
                <div className="flex items-center">
                    <Clock size={16} className="mr-1.5" />
                    {localWorkout.durationMinutes}분
                </div>
                <div className="flex items-center">
                    <Flame size={16} className="mr-1.5" />
                    {localWorkout.caloriesBurnedEst} kcal
                </div>
            </div>
        </div>
      </div>

      {/* Exercise List */}
      <div className="flex-1 px-5 -mt-6 z-20 pb-24 overflow-y-auto">
        <div className="bg-white rounded-t-3xl min-h-full pt-2 space-y-4">
            {localWorkout.exercises.map((exercise, idx) => (
                <div 
                    key={idx} 
                    onClick={() => toggleExercise(idx)}
                    className={`relative p-4 rounded-2xl border transition-all cursor-pointer ${
                        exercise.completed 
                        ? 'bg-gray-50 border-gray-200' 
                        : 'bg-white border-gray-100 shadow-sm hover:border-indigo-200'
                    }`}
                >
                    <div className="flex items-start">
                        <div className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center mr-4 transition-colors ${
                            exercise.completed 
                            ? 'bg-green-500 border-green-500 text-white' 
                            : 'border-gray-300 text-transparent'
                        }`}>
                            <Check size={14} strokeWidth={3} />
                        </div>
                        <div className="flex-1">
                            <h3 className={`font-bold text-lg mb-1 ${exercise.completed ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                                {exercise.name}
                            </h3>
                            <div className="flex items-center text-sm text-gray-500 space-x-3 mb-2">
                                <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded">{exercise.sets} 세트</span>
                                <span>×</span>
                                <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded">{exercise.reps}</span>
                            </div>
                            {exercise.notes && (
                                <p className="text-xs text-gray-400 bg-gray-50 p-2 rounded-lg mt-2">
                                    💡 {exercise.notes}
                                </p>
                            )}
                        </div>
                    </div>
                    {/* Rest Timer visual cue (static for now) */}
                    {!exercise.completed && (
                         <div className="absolute top-4 right-4 flex flex-col items-end">
                             <span className="text-[10px] text-gray-400 uppercase tracking-wider">Rest</span>
                             <span className="font-mono text-sm font-medium text-gray-600">{exercise.restSeconds}s</span>
                         </div>
                    )}
                </div>
            ))}
        </div>
      </div>

      {/* Footer Action */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-30">
         <div className="max-w-md mx-auto flex items-center justify-between">
             <div>
                 <p className="text-xs text-gray-500">진행률</p>
                 <div className="flex items-end">
                     <span className="text-2xl font-bold text-indigo-600">
                         {Math.round((localWorkout.exercises.filter(e => e.completed).length / localWorkout.exercises.length) * 100)}
                     </span>
                     <span className="text-sm font-medium text-gray-400 mb-1">%</span>
                 </div>
             </div>
             {localWorkout.isCompleted ? (
                 <Button size="lg" className="bg-green-500 hover:bg-green-600 shadow-green-200">
                    <Check className="mr-2 h-5 w-5" /> 완료됨
                 </Button>
             ) : (
                <Button size="lg" onClick={() => {/* Start workout logic */}}>
                    <Play className="mr-2 h-5 w-5 fill-current" /> 운동 시작
                </Button>
             )}
         </div>
      </div>
    </div>
  );
};
