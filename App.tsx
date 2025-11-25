import React, { useState, useEffect } from 'react';
import { BottomNav } from './components/BottomNav';
import { Dashboard } from './views/Dashboard';
import { AiCoach } from './views/AiCoach';
import { WorkoutDetail } from './views/WorkoutDetail';
import { NavigationTab, WorkoutRoutine, Difficulty, Goal } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavigationTab>('home');
  const [selectedWorkout, setSelectedWorkout] = useState<WorkoutRoutine | null>(null);
  const [workouts, setWorkouts] = useState<WorkoutRoutine[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  // 1. Load data from LocalStorage on startup
  useEffect(() => {
    const savedData = localStorage.getItem('fitgenius_workouts');
    if (savedData) {
      try {
        setWorkouts(JSON.parse(savedData));
      } catch (e) {
        console.error("Failed to parse workouts", e);
        initializeDefaults();
      }
    } else {
      initializeDefaults();
    }
    setIsLoaded(true);

    // PWA Install Prompt Listener
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const initializeDefaults = () => {
    const initialWorkouts: WorkoutRoutine[] = [
      {
        id: '1',
        title: '전신 기초 컨디셔닝',
        date: new Date().toISOString().split('T')[0],
        difficulty: Difficulty.BEGINNER,
        goal: Goal.WEIGHT_LOSS,
        durationMinutes: 30,
        caloriesBurnedEst: 250,
        isCompleted: false,
        exercises: [
          { name: '점핑 잭', sets: 3, reps: '30초', restSeconds: 30, notes: '가볍게 몸을 풀어주세요' },
          { name: '바디웨이트 스쿼트', sets: 3, reps: '15회', restSeconds: 45, notes: '무릎이 발끝을 넘지 않도록 주의' },
          { name: '푸시업 (무릎 대고)', sets: 3, reps: '10회', restSeconds: 45, notes: '코어에 힘을 주세요' },
          { name: '플랭크', sets: 3, reps: '30초', restSeconds: 60, notes: '허리가 꺾이지 않게 주의' },
        ]
      }
    ];
    setWorkouts(initialWorkouts);
  };

  // 2. Save data to LocalStorage whenever it changes
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('fitgenius_workouts', JSON.stringify(workouts));
    }
  }, [workouts, isLoaded]);

  // 3. Android Hardware Back Button Handling
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      // If we are in detail view, close it
      if (selectedWorkout) {
        setSelectedWorkout(null);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [selectedWorkout]);

  const handleWorkoutClick = (workout: WorkoutRoutine) => {
    // Push state so back button works
    window.history.pushState({ panel: 'detail' }, '', '');
    setSelectedWorkout(workout);
  };

  const handleBackFromDetail = () => {
    // Trigger browser back, which will fire popstate and close the modal
    window.history.back();
  };

  const handleWorkoutUpdate = (updatedWorkout: WorkoutRoutine) => {
    setWorkouts(prev => prev.map(w => w.id === updatedWorkout.id ? updatedWorkout : w));
    // Also update selected workout to reflect changes immediately
    setSelectedWorkout(updatedWorkout);
  };

  const handlePlanGenerated = (plan: WorkoutRoutine) => {
    setWorkouts(prev => [...prev, plan]);
    setActiveTab('home');
    // Scroll to top or give feedback could go here
  };

  const handleInstallClick = () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt.userChoice.then((choiceResult: any) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the install prompt');
      }
      setInstallPrompt(null);
    });
  };

  // Routing Logic
  const renderContent = () => {
    if (selectedWorkout) {
      return (
        <WorkoutDetail 
          workout={selectedWorkout} 
          onBack={handleBackFromDetail}
          onUpdate={handleWorkoutUpdate}
        />
      );
    }

    switch (activeTab) {
      case 'home':
        return (
          <Dashboard 
            workouts={workouts} 
            onWorkoutClick={handleWorkoutClick} 
            installPrompt={installPrompt}
            onInstallClick={handleInstallClick}
          />
        );
      case 'ai-coach':
        return <AiCoach onPlanGenerated={handlePlanGenerated} />;
      case 'calendar':
        return (
          <div className="flex flex-col items-center justify-center h-[70vh] p-6 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
               <span className="text-3xl">📅</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900">캘린더</h2>
            <p className="text-gray-500 mt-2 text-sm">운동 기록을 달력으로 볼 수 있는 기능이 곧 업데이트됩니다.</p>
          </div>
        );
      case 'profile':
        return (
          <div className="flex flex-col items-center justify-center h-[70vh] p-6 text-center">
            <div className="w-24 h-24 bg-indigo-100 rounded-full mb-4 flex items-center justify-center text-3xl text-indigo-600 font-bold shadow-inner">U</div>
            <h2 className="text-xl font-bold text-gray-900">내 정보</h2>
            <div className="mt-6 w-full max-w-xs space-y-3">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
                    <span className="text-sm text-gray-500">총 운동 횟수</span>
                    <span className="font-bold text-indigo-600">{workouts.filter(w => w.isCompleted).length}회</span>
                </div>
                 <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
                    <span className="text-sm text-gray-500">데이터 초기화</span>
                    <button 
                        onClick={() => {
                            if(confirm('모든 운동 기록을 삭제하시겠습니까?')) {
                                localStorage.removeItem('fitgenius_workouts');
                                window.location.reload();
                            }
                        }}
                        className="text-xs text-red-500 font-medium px-2 py-1 bg-red-50 rounded"
                    >
                        삭제
                    </button>
                </div>
                
                {installPrompt && (
                  <button 
                    onClick={handleInstallClick}
                    className="w-full bg-indigo-600 text-white p-4 rounded-xl shadow-md font-bold mt-4 flex items-center justify-center"
                  >
                    📥 앱 설치하기
                  </button>
                )}
            </div>
          </div>
        );
      default:
        return (
          <Dashboard 
            workouts={workouts} 
            onWorkoutClick={handleWorkoutClick} 
            installPrompt={installPrompt}
            onInstallClick={handleInstallClick}
          />
        );
    }
  };

  if (!isLoaded) return null;

  return (
    // Changed layout to w-full to fill mobile screen natively
    <div className="w-full h-screen bg-slate-50 relative overflow-hidden font-sans text-slate-900 flex flex-col">
      <div className="flex-1 overflow-y-auto no-scrollbar p-4 pt-6 pb-20">
         {renderContent()}
      </div>
      
      {!selectedWorkout && (
        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      )}
    </div>
  );
};

export default App;