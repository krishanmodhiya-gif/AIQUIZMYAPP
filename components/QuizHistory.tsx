
import React from 'react';
import { QuizHistoryItem } from '../types';

interface QuizHistoryProps {
  history: QuizHistoryItem[];
  onSelectQuiz: (id: string) => void;
  onClearHistory: () => void;
}

export const QuizHistory: React.FC<QuizHistoryProps> = ({ history, onSelectQuiz, onClearHistory }) => {
  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-white">Quiz History</h2>
        {history.length > 0 && (
            <button
            onClick={onClearHistory}
            className="px-4 py-2 text-sm font-medium text-red-300 bg-red-900/50 rounded-md hover:bg-red-900"
            >
            Clear History
            </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="text-center py-20 bg-slate-800/50 rounded-lg border border-slate-700">
            <h3 className="text-xl font-semibold text-white">No Quizzes Found</h3>
            <p className="text-slate-400 mt-2">Generate your first quiz to see it here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {history.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((item) => (
            <div
              key={item.id}
              className="bg-slate-800/50 p-5 rounded-lg border border-slate-700 flex justify-between items-center hover:bg-slate-800 hover:border-indigo-500 transition-all duration-200 cursor-pointer"
              onClick={() => onSelectQuiz(item.id)}
            >
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="text-xl font-semibold text-white">{item.topic}</h3>
                  <span className="text-xs font-medium text-indigo-200 bg-indigo-900/50 px-2 py-1 rounded-full border border-indigo-800">{item.language}</span>
                  <span className="text-xs font-medium text-teal-200 bg-teal-900/50 px-2 py-1 rounded-full border border-teal-800">{item.difficulty}</span>
                </div>
                <p className="text-sm text-slate-400 mt-1">
                  {item.questionCount} Questions | Created on:{' '}
                  {new Date(item.createdAt).toLocaleDateString()}
                </p>
              </div>
              <button className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
                View
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
