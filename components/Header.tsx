import React from 'react';
import { View } from '../types';
import { HistoryIcon } from './icons/HistoryIcon';
import { NewQuizIcon } from './icons/NewQuizIcon';
import { YouTubeIcon } from './icons/YouTubeIcon';

interface HeaderProps {
  navigateTo: (view: View) => void;
}

export const Header: React.FC<HeaderProps> = ({ navigateTo }) => {
  return (
    <header className="bg-slate-900/50 backdrop-blur-lg sticky top-0 z-10 border-b border-slate-700">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <a
              href="https://youtube.com/@historyfactshindi?si=epibqefpzxrGSIIL"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit YouTube Channel"
              className="flex items-center text-slate-400 hover:text-white transition-colors"
            >
              <YouTubeIcon className="w-6 h-4" />
              <span className="ml-1.5 text-sm font-medium hidden sm:block">YouTube Channel</span>
            </a>
            <div className="flex items-center space-x-2">
              <svg
                className="w-8 h-8 text-indigo-400"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12 2L2 7L12 12L22 7L12 2Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M2 17L12 22L22 17"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M2 12L12 17L22 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <h1 className="text-xl font-bold text-white hidden sm:block">Pro Quiz Generator</h1>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => navigateTo(View.GENERATOR)}
              className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-indigo-500 transition-all duration-200"
            >
              <NewQuizIcon className="w-4 h-4" />
              <span>New Quiz</span>
            </button>
            <button
              onClick={() => navigateTo(View.HISTORY)}
              className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-slate-300 bg-slate-800 rounded-md hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-indigo-500 transition-all duration-200"
            >
              <HistoryIcon className="w-4 h-4" />
              <span>History</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};