import React from 'react';
import { BarChart, Bar, XAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Download } from 'lucide-react';
import { WorkoutRoutine } from '../types';
import { WorkoutCard } from '../components/WorkoutCard';

interface DashboardProps {
  workouts: WorkoutRoutine[];
  onWorkoutClick: (workout: WorkoutRoutine) => void;
  installPrompt: any;
  onInstallClick: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ workouts, onWorkoutClick, installPrompt, onInstallClick }) => {
  const today = new Date().toISOString().split('T')[0];
  const todaysWorkouts = workouts.filter(w => w.date === today);

  // Mock data for the chart - typically this would be calculated from actual history
  const chartData = [
    { name: '월', minutes: 45 },
    { name: '화', minutes: 30 },
    { name: '수', minutes: 60 },
    { name: '목', minutes: 0 },
    { name: '금', minutes: 50 },
    { name: '토', minutes: 90 },
    { name: '일', minutes: 20 },
  ];

  const totalMinutes = workouts.reduce((acc, curr) => acc + (curr.isCompleted ? curr.durationMinutes : 0), 0);

  return (
    <div className="space-y-6 pb-24">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">안녕하세요, 회원님! 👋</h1>
          <p className="text-gray-500 text-sm">오늘도 건강한 하루 되세요.</p>
        </div>
        <div className="flex items-center space-x-2">
          {installPrompt && (
            <button 
              onClick={onInstallClick}
              className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-indigo-200 animate-bounce"
              aria-label="Install App"
            >
              <Download size={20} />
            </button>
          )}
          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold">
            U
          </div>
        </div>
      </header>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-indigo-600 p-4 rounded-2xl text-white shadow-lg shadow-indigo-200">
          <p className="text-indigo-200 text-xs mb-1">이번 주 운동 시간</p>
          <div className="text-3xl font-bold">{totalMinutes}<span className="text-lg font-normal text-indigo-200 ml-1">분</span></div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-gray-500 text-xs mb-1">완료한 운동</p>
          <div className="text-3xl font-bold text-gray-900">{workouts.filter(w => w.isCompleted).length}<span className="text-lg font-normal text-gray-400 ml-1">개</span></div>
        </div>
      </div>

      {/* Weekly Progress Chart */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-sm font-bold text-gray-900 mb-4">주간 활동 분석</h2>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9ca3af'}} dy={10} />
              <Tooltip 
                cursor={{fill: '#f3f4f6'}}
                contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
              />
              <Bar dataKey="minutes" fill="#4f46e5" radius={[4, 4, 4, 4]} barSize={12} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Today's Schedule */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-bold text-gray-900">오늘의 일정</h2>
          <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md">{today}</span>
        </div>
        
        {todaysWorkouts.length > 0 ? (
          todaysWorkouts.map(workout => (
            <WorkoutCard key={workout.id} workout={workout} onClick={() => onWorkoutClick(workout)} />
          ))
        ) : (
          <div className="bg-white rounded-2xl p-8 text-center border border-dashed border-gray-300">
            <p className="text-gray-500 mb-2">예정된 운동이 없습니다.</p>
            <p className="text-sm text-indigo-600">AI 코치에게 루틴을 요청해보세요!</p>
          </div>
        )}
      </div>
    </div>
  );
};