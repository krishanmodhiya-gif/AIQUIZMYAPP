import React, { useState, useMemo, useEffect } from 'react';
import { Quiz } from '../types';

interface QuizViewProps {
  quiz: Quiz;
  startMode: 'selection' | 'solo' | 'multiplayer_setup';
  onNewGame: () => void;
}

const TrophyIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.87 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.13 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>
    </svg>
);


export const QuizView: React.FC<QuizViewProps> = ({ quiz, startMode, onNewGame }) => {
  const [gameMode, setGameMode] = useState<'selection' | 'solo' | 'multiplayer'>(
      startMode === 'solo' ? 'solo' : (startMode === 'multiplayer_setup' ? 'multiplayer' : 'selection')
  );
  
  // --- SOLO MODE STATE ---
  const [soloUserAnswers, setSoloUserAnswers] = useState<Record<number, string>>({});
  const [showSoloResults, setShowSoloResults] = useState(false);

  // --- MULTIPLAYER MODE STATE ---
  const [multiplayerStage, setMultiplayerStage] = useState<'setup' | 'playing' | 'results'>('setup');
  const [playerNames, setPlayerNames] = useState<[string, string]>(['Player 1', 'Player 2']);
  const [playerAnswers, setPlayerAnswers] = useState<[Record<number, string>, Record<number, string>]>([{}, {}]);
  const [scores, setScores] = useState<[number, number]>([0, 0]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isAnswerConfirmed, setIsAnswerConfirmed] = useState(false);

  // --- SOLO MODE LOGIC ---
  const handleSoloOptionChange = (questionIndex: number, option: string) => {
    setSoloUserAnswers((prev) => ({
      ...prev,
      [questionIndex]: option,
    }));
  };

  const soloScore = useMemo(() => {
    return quiz.questions.reduce((score, question, index) => {
      return soloUserAnswers[index] === question.correctAnswer ? score + 1 : score;
    }, 0);
  }, [soloUserAnswers, quiz.questions]);

  const handleSoloSubmit = () => {
    setShowSoloResults(true);
    window.scrollTo(0, 0);
  };
  
  const resetSoloGame = () => {
    setShowSoloResults(false);
    setSoloUserAnswers({});
  };
  
  const soloGetOptionClass = (questionIndex: number, option: string) => {
      if (!showSoloResults) {
          if (soloUserAnswers[questionIndex] === option) {
              return 'border-indigo-500 bg-slate-700';
          }
          return 'border-slate-700 bg-slate-800 hover:bg-slate-700';
      }
      
      const isCorrect = option === quiz.questions[questionIndex].correctAnswer;
      const isSelected = soloUserAnswers[questionIndex] === option;

      if (isCorrect) return 'border-green-500 bg-green-500/10';
      if (isSelected && !isCorrect) return 'border-red-500 bg-red-500/10';
      return 'border-slate-700 bg-slate-800 opacity-60';
  };
  
  // --- MULTIPLAYER LOGIC ---
  const handlePlayerNameChange = (index: 0 | 1, name: string) => {
    const newNames = [...playerNames] as [string, string];
    newNames[index] = name;
    setPlayerNames(newNames);
  };

  const startMultiplayerGame = () => {
    setMultiplayerStage('playing');
  };
  
  const handleMultiplayerOptionChange = (playerIndex: 0 | 1, option: string) => {
    setPlayerAnswers(prev => {
        const newAnswers = [...prev] as [Record<number, string>, Record<number, string>];
        const playerSpecificAnswers = {...newAnswers[playerIndex]};
        playerSpecificAnswers[currentQuestionIndex] = option;
        newAnswers[playerIndex] = playerSpecificAnswers;
        return newAnswers;
    });
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
        setIsAnswerConfirmed(false);
    } else {
        setMultiplayerStage('results');
        window.scrollTo(0, 0);
    }
  };

  useEffect(() => {
    if (gameMode !== 'multiplayer' || multiplayerStage !== 'playing' || isAnswerConfirmed) {
        return;
    }

    const bothAnswered = playerAnswers[0][currentQuestionIndex] && playerAnswers[1][currentQuestionIndex];

    if (bothAnswered) {
        // Confirm answers and calculate score
        setIsAnswerConfirmed(true);
        // FIX: Assert the type of the spread array to be a tuple [number, number].
        const newScores = [...scores] as [number, number];
        const currentQuestion = quiz.questions[currentQuestionIndex];
        if (playerAnswers[0][currentQuestionIndex] === currentQuestion.correctAnswer) newScores[0]++;
        if (playerAnswers[1][currentQuestionIndex] === currentQuestion.correctAnswer) newScores[1]++;
        setScores(newScores);

        // Wait for a bit to show results, then advance
        const timer = setTimeout(() => {
            handleNextQuestion();
        }, 2500); // 2.5 second delay

        return () => clearTimeout(timer); // Cleanup timer on component unmount or dependency change
    }
  }, [playerAnswers, currentQuestionIndex, gameMode, multiplayerStage, isAnswerConfirmed, quiz.questions, scores]);


  const multiGetOptionClass = (playerIndex: 0 | 1, option: string) => {
      const currentAnswer = playerAnswers[playerIndex][currentQuestionIndex];
      if (!isAnswerConfirmed) {
          return currentAnswer === option
              ? 'border-indigo-500 bg-slate-700'
              : 'border-slate-700 bg-slate-800 hover:bg-slate-700';
      }
      
      const isCorrect = option === quiz.questions[currentQuestionIndex].correctAnswer;
      const isSelected = currentAnswer === option;

      if (isCorrect) return 'border-green-500 bg-green-500/10 text-white';
      if (isSelected && !isCorrect) return 'border-red-500 bg-red-500/10 text-white';
      return 'border-slate-700 bg-slate-800 opacity-60';
  };
  
  const leaderboard = useMemo(() => {
    if (gameMode !== 'multiplayer' || multiplayerStage !== 'results') return [];
    return [
      { name: playerNames[0], score: scores[0] },
      { name: playerNames[1], score: scores[1] }
    ].sort((a, b) => b.score - a.score);
  }, [multiplayerStage, playerNames, scores, gameMode]);
  
  // RENDER LOGIC
  if (gameMode === 'selection') {
    return (
      <div className="container mx-auto p-4 sm:p-6 lg:p-8 flex flex-col items-center justify-center min-h-[calc(100vh-12rem)]">
        <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-2">
              <h2 className="text-3xl font-bold text-white">{quiz.topic}</h2>
              <span className="text-xs font-medium text-indigo-200 bg-indigo-900/50 px-2 py-1 rounded-full border border-indigo-800">{quiz.language}</span>
              <span className="text-xs font-medium text-teal-200 bg-teal-900/50 px-2 py-1 rounded-full border border-teal-800">{quiz.difficulty}</span>
            </div>
            <p className="text-slate-400 mb-8">{quiz.questions.length} Questions</p>
            <div className="flex flex-col sm:flex-row gap-4">
                <button onClick={() => setGameMode('solo')} className="w-64 px-8 py-4 text-xl font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors">
                    Play Solo
                </button>
                <button onClick={() => { setGameMode('multiplayer'); setMultiplayerStage('setup'); }} className="w-64 px-8 py-4 text-xl font-bold text-white bg-teal-600 rounded-lg hover:bg-teal-700 transition-colors">
                    Multiplayer
                </button>
            </div>
        </div>
      </div>
    );
  }

  if (gameMode === 'solo') {
    return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8">
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-1">
                <h2 className="text-3xl font-bold text-white">{quiz.topic}</h2>
                <span className="text-xs font-medium text-indigo-200 bg-indigo-900/50 px-2 py-1 rounded-full border border-indigo-800">{quiz.language}</span>
                <span className="text-xs font-medium text-teal-200 bg-teal-900/50 px-2 py-1 rounded-full border border-teal-800">{quiz.difficulty}</span>
                </div>
                <p className="text-slate-400">{quiz.questions.length} Questions</p>
            </div>

            {showSoloResults && (
                <div className="sticky top-20 bg-slate-800/80 backdrop-blur-md p-4 rounded-lg mb-8 z-10 border border-slate-700">
                    <div className="flex justify-between items-center">
                        <div>
                            <h3 className="text-xl font-bold text-white">Your Score</h3>
                            <p className={`text-3xl font-bold ${soloScore > (quiz.questions.length / 2) ? 'text-green-400' : 'text-red-400'}`}>
                                {soloScore} / {quiz.questions.length}
                            </p>
                        </div>
                        <button onClick={resetSoloGame} className="px-6 py-2 font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors">
                            Retake Quiz
                        </button>
                    </div>
                </div>
            )}

            <div className="space-y-6">
                {quiz.questions.map((q, index) => (
                <div key={index} className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
                    <p className="text-lg font-semibold text-slate-100">
                    <span className="text-indigo-400 mr-2">Q{index + 1}.</span>
                    {q.question}
                    </p>
                    <div className="mt-4 space-y-3">
                    {q.options.map((option, optIndex) => {
                        const isCorrect = showSoloResults && option === q.correctAnswer;
                        const isSelectedWrong = showSoloResults && soloUserAnswers[index] === option && !isCorrect;
                        return (
                            <label key={optIndex} className={`flex items-center justify-between p-4 rounded-md cursor-pointer transition-all duration-200 border ${soloGetOptionClass(index, option)}`}>
                                <div className="flex items-center">
                                    <input type="radio" name={`question-${index}`} value={option} checked={soloUserAnswers[index] === option} onChange={() => !showSoloResults && handleSoloOptionChange(index, option)} className="w-5 h-5 accent-indigo-500" disabled={showSoloResults} />
                                    <span className="ml-4 text-slate-300">{option}</span>
                                </div>
                                {isCorrect && <span className="px-2 py-1 text-xs font-bold text-white bg-green-600 rounded-full">Correct</span>}
                                {isSelectedWrong && <span className="px-2 py-1 text-xs font-bold text-white bg-red-600 rounded-full">Wrong</span>}
                            </label>
                        );
                    })}
                    </div>
                    {showSoloResults && q.explanation && (
                        <div className="mt-4 pt-4 border-t border-slate-700">
                            <p className="text-sm font-semibold text-amber-400">Explanation:</p>
                            <p className="text-slate-300 mt-1">{q.explanation}</p>
                        </div>
                    )}
                </div>
                ))}
            </div>

            {!showSoloResults && (
                <div className="mt-8 flex justify-center">
                <button onClick={handleSoloSubmit} className="w-full max-w-md px-8 py-4 text-xl font-bold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors">
                    Submit & See Results
                </button>
                </div>
            )}
            
            {showSoloResults && (
                <div className="mt-8 flex justify-center">
                <button onClick={onNewGame} className="w-full max-w-md px-8 py-4 text-xl font-bold text-white bg-slate-600 rounded-lg hover:bg-slate-700 transition-colors">
                    New Game
                </button>
                </div>
            )}
        </div>
    );
  }

  if (gameMode === 'multiplayer') {
    if (multiplayerStage === 'setup') {
        return (
            <div className="container mx-auto p-4 sm:p-6 lg:p-8 flex flex-col items-center justify-center min-h-[calc(100vh-12rem)]">
                <div className="w-full max-w-md bg-slate-800/50 p-8 rounded-lg border border-slate-700">
                    <h2 className="text-3xl font-bold text-white text-center mb-6">2-Player Setup</h2>
                    <div className="space-y-4 mb-8">
                        <div>
                            <label className="block text-slate-300 mb-2" htmlFor="player-0">Player 1 Name</label>
                            <input type="text" id="player-0" value={playerNames[0]} onChange={(e) => handlePlayerNameChange(0, e.target.value)} className="w-full px-4 py-2 text-white bg-slate-700 border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
                        </div>
                        <div>
                            <label className="block text-slate-300 mb-2" htmlFor="player-1">Player 2 Name</label>
                            <input type="text" id="player-1" value={playerNames[1]} onChange={(e) => handlePlayerNameChange(1, e.target.value)} className="w-full px-4 py-2 text-white bg-slate-700 border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
                        </div>
                    </div>
                    <button onClick={startMultiplayerGame} className="w-full px-8 py-3 text-lg font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors">
                        Start Duel
                    </button>
                </div>
            </div>
        );
    }
    
    if (multiplayerStage === 'results') {
        return (
            <div className="container mx-auto p-4 sm:p-6 lg:p-8">
                <div className="w-full max-w-3xl mx-auto">
                    <div className="bg-slate-800/50 p-8 rounded-lg border border-slate-700">
                        <h2 className="text-4xl font-bold text-white text-center mb-2">Final Results</h2>
                        <div className="flex justify-center items-center gap-3 text-center mb-8">
                            <p className="text-slate-400">{quiz.topic}</p>
                            <span className="text-xs font-medium text-teal-200 bg-teal-900/50 px-2 py-1 rounded-full border border-teal-800">{quiz.difficulty}</span>
                        </div>
                        <div className="space-y-4">
                            {leaderboard.map((player, index) => (
                                <div key={player.name} className={`flex items-center justify-between p-4 rounded-lg ${index === 0 ? 'bg-amber-500/20 border-amber-500' : 'bg-slate-700/50 border-slate-600'} border`}>
                                    <div className="flex items-center space-x-4">
                                        <span className={`text-xl font-bold ${index === 0 ? 'text-amber-400' : 'text-slate-400'}`}>#{index + 1}</span>
                                        <span className="text-lg font-semibold text-white">{player.name}</span>
                                        {index === 0 && <TrophyIcon className="w-6 h-6 text-amber-400" />}
                                    </div>
                                    <span className="text-2xl font-bold text-white">{player.score} <span className="text-base text-slate-400">/ {quiz.questions.length}</span></span>
                                </div>
                            ))}
                        </div>
                        <button onClick={onNewGame} className="mt-8 w-full px-8 py-3 text-lg font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors">
                            New Game
                        </button>
                    </div>
                    
                    <div className="mt-12">
                        <h3 className="text-3xl font-bold text-white text-center mb-8">Review & Explanations</h3>
                        <div className="space-y-6">
                            {quiz.questions.map((q, index) => (
                                <div key={index} className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
                                    <p className="text-lg font-semibold text-slate-100 mb-4">
                                        <span className="text-indigo-400 mr-2">Q{index + 1}.</span>
                                        {q.question}
                                    </p>
                                    <div className="space-y-4 border-t border-slate-700 pt-4">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <p className="font-semibold text-indigo-400">{playerNames[0]}'s Answer:</p>
                                                <p className={`mt-1 font-medium ${playerAnswers[0][index] === q.correctAnswer ? 'text-green-400' : 'text-red-400'}`}>
                                                    {playerAnswers[0][index] || 'Not Answered'}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="font-semibold text-teal-400">{playerNames[1]}'s Answer:</p>
                                                <p className={`mt-1 font-medium ${playerAnswers[1][index] === q.correctAnswer ? 'text-green-400' : 'text-red-400'}`}>
                                                    {playerAnswers[1][index] || 'Not Answered'}
                                                </p>
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-slate-400">Correct Answer:</p>
                                            <p className="text-slate-200 mt-1">{q.correctAnswer}</p>
                                        </div>
                                        {q.explanation && (
                                            <div>
                                                <p className="text-sm font-semibold text-amber-400">Explanation:</p>
                                                <p className="text-slate-300 mt-1">{q.explanation}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (multiplayerStage === 'playing') {
        const currentQuestion = quiz.questions[currentQuestionIndex];
        return (
            <div className="container mx-auto p-4 sm:p-6 lg:p-8 flex flex-col h-[calc(100vh-8rem)]">
                {/* Main Content Area */}
                <div className="flex-grow flex flex-col min-h-0">
                    {/* Question Display */}
                    <div className="flex-shrink-0 bg-slate-800 border border-indigo-500/50 rounded-lg p-6 mb-6">
                        <p className="text-sm text-slate-400 text-center mb-2">Question {currentQuestionIndex + 1} / {quiz.questions.length}</p>
                        <p className="text-2xl lg:text-3xl text-center font-semibold text-slate-100">
                            {currentQuestion.question}
                        </p>
                    </div>

                    {/* Player Panels */}
                    <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Player 1's Panel */}
                        <div className="flex flex-col bg-slate-800/50 border border-slate-700 rounded-lg p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="text-xl font-bold text-indigo-400 truncate">{playerNames[0]}</h4>
                                <p className="text-2xl font-bold text-indigo-400">{scores[0]}</p>
                            </div>
                            <div className="grid grid-cols-1 gap-4 flex-grow">
                                {currentQuestion.options.map((option, optIndex) => (
                                    <label key={`p1-${optIndex}`} className={`flex items-center justify-center p-4 rounded-md cursor-pointer transition-all duration-200 border text-center min-h-[70px] ${multiGetOptionClass(0, option)}`}>
                                        <input type="radio" name={`p1-question-${currentQuestionIndex}`} value={option} checked={playerAnswers[0][currentQuestionIndex] === option} onChange={() => !isAnswerConfirmed && handleMultiplayerOptionChange(0, option)} className="sr-only" disabled={isAnswerConfirmed}/>
                                        <span className="text-slate-200 font-medium">{option}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Player 2's Panel */}
                        <div className="flex flex-col bg-slate-800/50 border border-slate-700 rounded-lg p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="text-xl font-bold text-teal-400 truncate">{playerNames[1]}</h4>
                                <p className="text-2xl font-bold text-teal-400">{scores[1]}</p>
                            </div>
                            <div className="grid grid-cols-1 gap-4 flex-grow">
                                {currentQuestion.options.map((option, optIndex) => (
                                    <label key={`p2-${optIndex}`} className={`flex items-center justify-center p-4 rounded-md cursor-pointer transition-all duration-200 border text-center min-h-[70px] ${multiGetOptionClass(1, option)}`}>
                                        <input type="radio" name={`p2-question-${currentQuestionIndex}`} value={option} checked={playerAnswers[1][currentQuestionIndex] === option} onChange={() => !isAnswerConfirmed && handleMultiplayerOptionChange(1, option)} className="sr-only" disabled={isAnswerConfirmed}/>
                                        <span className="text-slate-200 font-medium">{option}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }
  }

  return null; // Should not be reached
};