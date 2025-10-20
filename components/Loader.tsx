
import React from 'react';

interface LoaderProps {
  topic: string;
}

export const Loader: React.FC<LoaderProps> = ({ topic }) => {
  return (
    <div className="fixed inset-0 bg-slate-900 bg-opacity-80 backdrop-blur-sm flex flex-col justify-center items-center z-50">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-indigo-400"></div>
      <h2 className="text-2xl font-bold text-white mt-8">Generating Your Quiz</h2>
      <p className="text-slate-300 mt-2">
        Gemini is crafting 50 questions on "{topic}"...
      </p>
    </div>
  );
};
