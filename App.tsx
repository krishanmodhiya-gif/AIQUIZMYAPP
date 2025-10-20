import React, { useState, useCallback, useEffect } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Quiz, QuizHistoryItem, View } from './types';
import { generateQuiz } from './services/geminiService';
import { Header } from './components/Header';
import { QuizGeneratorForm } from './components/QuizGeneratorForm';
import { QuizView } from './components/QuizView';
import { QuizHistory } from './components/QuizHistory';
import { Loader } from './components/Loader';

const App: React.FC = () => {
  const [view, setView] = useState<View>(View.GENERATOR);
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingTopic, setLoadingTopic] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [startMode, setStartMode] = useState<'selection' | 'solo' | 'multiplayer_setup'>('selection');

  const [quizHistory, setQuizHistory] = useLocalStorage<QuizHistoryItem[]>('quizHistory', []);
  const [quizData, setQuizData] = useLocalStorage<Record<string, Quiz>>('quizData', {});

  useEffect(() => {
    const secondAdContainer = document.getElementById('second-ad-container');
    if (secondAdContainer) {
      if (view === View.QUIZ) {
        secondAdContainer.style.display = 'none';
      } else {
        secondAdContainer.style.display = 'block';
      }
    }
  }, [view]);

  const handleGenerateQuiz = useCallback(async (topic: string, language: string, gameMode: 'solo' | 'multiplayer', difficulty: string) => {
    setIsLoading(true);
    setLoadingTopic(topic);
    setError(null);
    try {
      const newQuiz = await generateQuiz(topic, language, difficulty);
      setCurrentQuiz(newQuiz);

      // Update history and data
      const newHistoryItem: QuizHistoryItem = {
        id: newQuiz.id,
        topic: newQuiz.topic,
        language: newQuiz.language,
        difficulty: newQuiz.difficulty,
        questionCount: newQuiz.questions.length,
        createdAt: newQuiz.createdAt,
      };
      setQuizHistory(prev => [newHistoryItem, ...prev]);
      setQuizData(prev => ({...prev, [newQuiz.id]: newQuiz}));
      
      setStartMode(gameMode === 'solo' ? 'solo' : 'multiplayer_setup');
      setView(View.QUIZ);
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
      setView(View.GENERATOR);
    } finally {
      setIsLoading(false);
    }
  }, [setQuizHistory, setQuizData]);
  
  const handleSelectQuizFromHistory = (id: string) => {
    const selectedQuiz = quizData[id];
    if (selectedQuiz) {
        if (view === View.QUIZ && currentQuiz && currentQuiz.id !== id) {
             if (!window.confirm("Are you sure? Loading this quiz will end your current session.")) {
                return;
            }
        }
        setCurrentQuiz(selectedQuiz);
        setStartMode('selection'); // Always show mode selection for history quizzes
        setView(View.QUIZ);
    }
  };

  const handleClearHistory = () => {
      if(window.confirm("Are you sure you want to clear all quiz history? This action cannot be undone.")){
        // Explicitly remove from localStorage for robustness
        window.localStorage.removeItem('quizHistory');
        window.localStorage.removeItem('quizData');
        // Update state to trigger re-render
        setQuizHistory([]);
        setQuizData({});
      }
  }

  const navigateTo = (targetView: View, force: boolean = false) => {
    // If trying to navigate to generator from an active quiz, confirm first.
    // 'force' is true when the quiz is over, so no confirmation is needed.
    if (!force && view === View.QUIZ && targetView === View.GENERATOR) {
      if (window.confirm("Are you sure you want to start a new quiz? Your current progress will be lost.")) {
        setView(targetView);
        setCurrentQuiz(null);
      }
    } else {
      setView(targetView);
      // Always clear the current quiz when going to the generator.
      if (targetView === View.GENERATOR) {
        setCurrentQuiz(null);
      }
    }
  };

  const renderContent = () => {
    switch (view) {
      case View.GENERATOR:
        return <QuizGeneratorForm onGenerate={handleGenerateQuiz} isLoading={isLoading} />;
      case View.QUIZ:
        // Pass a function to QuizView to handle the "New Game" button click.
        return currentQuiz ? <QuizView quiz={currentQuiz} startMode={startMode} onNewGame={() => navigateTo(View.GENERATOR, true)} /> : <p>No quiz selected.</p>;
      case View.HISTORY:
        return <QuizHistory history={quizHistory} onSelectQuiz={handleSelectQuizFromHistory} onClearHistory={handleClearHistory} />;
      default:
        return <QuizGeneratorForm onGenerate={handleGenerateQuiz} isLoading={isLoading} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900">
      {isLoading && <Loader topic={loadingTopic} />}
      <Header navigateTo={navigateTo} />
      <main>
        {error && (
            <div className="container mx-auto p-4">
                <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-md relative" role="alert">
                    <strong className="font-bold">Error: </strong>
                    <span className="block sm:inline">{error}</span>
                </div>
            </div>
        )}
        {renderContent()}
      </main>
    </div>
  );
};

export default App;