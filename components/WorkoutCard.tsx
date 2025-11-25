import React from 'react';
import { Clock, Flame, ChevronRight, CheckCircle } from 'lucide-react';
import { WorkoutRoutine } from '../types';

interface WorkoutCardProps {
  workout: WorkoutRoutine;
  onClick: () => void;
}

export const WorkoutCard: React.FC<WorkoutCardProps> = ({ workout, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:scale-[0.98] transition-transform cursor-pointer mb-3 relative overflow-hidden"
    >
      {workout.isCompleted && (
        <div className="absolute top-0 right-0 bg-green-500 text-white px-2 py-1 text-xs font-bold rounded-bl-xl">
          완료됨
        </div>
      )}
      
      <div className="flex justify-between items-start mb-2">
        <div>
          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium mb-2 ${
            workout.goal === '체중 감량' ? 'bg-orange-100 text-orange-700' :
            workout.goal === '근육 증가' ? 'bg-blue-100 text-blue-700' :
            'bg-green-100 text-green-700'
          }`}>
            {workout.goal}
          </span>
          <h3 className="text-lg font-bold text-gray-900">{workout.title}</h3>
        </div>
      </div>

      <div className="flex items-center text-gray-500 text-sm space-x-4">
        <div className="flex items-center">
          <Clock size={14} className="mr-1" />
          <span>{workout.durationMinutes}분</span>
        </div>
        <div className="flex items-center">
          <Flame size={14} className="mr-1" />
          <span>{workout.caloriesBurnedEst} kcal</span>
        </div>
        <div className="flex items-center">
            <span className="text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-600">
                {workout.exercises.length} 동작
            </span>
        </div>
      </div>

      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300">
        <ChevronRight size={24} />
      </div>
    </div>
  );
};
