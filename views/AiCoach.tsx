import React, { useState } from 'react';
import { Sparkles, Loader2, Dumbbell, Clock, Target } from 'lucide-react';
import { Button } from '../components/Button';
import { Difficulty, Goal, WorkoutRoutine } from '../types';
import { generateWorkoutPlan } from '../services/geminiService';

interface AiCoachProps {
  onPlanGenerated: (plan: WorkoutRoutine) => void;
}

export const AiCoach: React.FC<AiCoachProps> = ({ onPlanGenerated }) => {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'form' | 'generating'>('form');
  
  // Form State
  const [selectedGoal, setSelectedGoal] = useState<Goal>(Goal.MUSCLE_GAIN);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>(Difficulty.BEGINNER);
  const [duration, setDuration] = useState(30);
  const [equipment, setEquipment] = useState('');

  const handleGenerate = async () => {
    setLoading(true);
    setStep('generating');
    
    try {
      const generatedPlan = await generateWorkoutPlan(
        selectedGoal,
        selectedDifficulty,
        duration,
        equipment || '맨몸 (None)'
      );

      const newRoutine: WorkoutRoutine = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().split('T')[0],
        ...generatedPlan,
      } as WorkoutRoutine;

      onPlanGenerated(newRoutine);
    } catch (error) {
      alert("루틴 생성 중 오류가 발생했습니다. 다시 시도해주세요.");
      setStep('form');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'generating') {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center px-6">
        <div className="relative">
          <div className="absolute inset-0 bg-indigo-100 rounded-full blur-xl animate-pulse"></div>
          <div className="relative bg-white p-6 rounded-full shadow-xl mb-8">
             <Sparkles className="w-12 h-12 text-indigo-600 animate-spin-slow" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">AI가 루틴을 생성 중입니다</h2>
        <p className="text-gray-500 mb-8 max-w-xs">회원님의 목표와 컨디션에 딱 맞는 최적의 운동 계획을 설계하고 있어요.</p>
        
        <div className="flex items-center space-x-2 text-sm text-indigo-600 font-medium">
            <Loader2 className="animate-spin" size={16} />
            <span>잠시만 기다려주세요...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">AI 트레이너</h1>
        <p className="text-gray-500 text-sm">원하는 목표를 설정하면 맞춤형 루틴을 만들어드립니다.</p>
      </header>

      <div className="space-y-6">
        {/* Goal Selection */}
        <section className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center mb-3 text-gray-900 font-bold">
            <Target className="w-5 h-5 mr-2 text-indigo-500" />
            운동 목표
          </div>
          <div className="grid grid-cols-2 gap-2">
            {Object.values(Goal).map((g) => (
              <button
                key={g}
                onClick={() => setSelectedGoal(g)}
                className={`p-3 rounded-xl text-sm font-medium text-left transition-all border ${
                  selectedGoal === g
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 ring-1 ring-indigo-200'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </section>

        {/* Difficulty & Duration */}
        <section className="grid grid-cols-1 gap-4">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
             <div className="flex items-center mb-3 text-gray-900 font-bold">
                <Dumbbell className="w-5 h-5 mr-2 text-indigo-500" />
                난이도
             </div>
             <div className="flex space-x-2">
                {Object.values(Difficulty).map((d) => (
                    <button
                        key={d}
                        onClick={() => setSelectedDifficulty(d)}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                            selectedDifficulty === d
                            ? 'bg-gray-900 text-white'
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        }`}
                    >
                        {d}
                    </button>
                ))}
             </div>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center mb-3 text-gray-900 font-bold">
                <Clock className="w-5 h-5 mr-2 text-indigo-500" />
                목표 시간: <span className="ml-2 text-indigo-600">{duration}분</span>
             </div>
             <input 
                type="range" 
                min="10" 
                max="120" 
                step="5" 
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
             />
             <div className="flex justify-between text-xs text-gray-400 mt-2">
                <span>10분</span>
                <span>60분</span>
                <span>120분</span>
             </div>
          </div>
        </section>

        {/* Equipment Input */}
        <section className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <label className="block text-sm font-bold text-gray-900 mb-2">사용 가능한 기구 (선택사항)</label>
            <input 
                type="text"
                placeholder="예: 덤벨, 밴드, 폼롤러, 헬스장"
                value={equipment}
                onChange={(e) => setEquipment(e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
            />
        </section>

        <Button 
            onClick={handleGenerate} 
            disabled={loading} 
            fullWidth 
            size="lg"
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-200"
        >
            <Sparkles className="w-5 h-5 mr-2" />
            AI 루틴 생성하기
        </Button>
      </div>
    </div>
  );
};
