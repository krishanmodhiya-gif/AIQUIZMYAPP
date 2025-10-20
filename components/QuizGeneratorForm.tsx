import React, { useState, useRef, useEffect } from 'react';
import { UserIcon, UsersIcon } from './icons/PlayerIcons';

interface QuizGeneratorFormProps {
  onGenerate: (topic: string, language: string, gameMode: 'solo' | 'multiplayer', difficulty: string) => void;
  isLoading: boolean;
}

const POPULAR_TOPICS = ["Haryana GK", "Indian History", "General Science", "SSC CGL Quant", "Current Affairs 2024", "Indian Polity"];
const LANGUAGES = [{ value: 'Hindi', label: 'हिन्दी' }, { value: 'English', label: 'English' }];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Advanced'];


const SearchIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
);

const ChevronDownIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
);


export const QuizGeneratorForm: React.FC<QuizGeneratorFormProps> = ({ onGenerate, isLoading }) => {
  const [topic, setTopic] = useState(POPULAR_TOPICS[0]);
  const [selectedPreset, setSelectedPreset] = useState(POPULAR_TOPICS[0]);
  const [language, setLanguage] = useState('Hindi');
  const [difficulty, setDifficulty] = useState('Medium');
  const [gameMode, setGameMode] = useState<'solo' | 'multiplayer'>('solo');
  const [error, setError] = useState('');
  
  const [isTopicSelectorOpen, setIsTopicSelectorOpen] = useState(false);
  const [isLanguageSelectorOpen, setIsLanguageSelectorOpen] = useState(false);
  const [isDifficultySelectorOpen, setIsDifficultySelectorOpen] = useState(false);
  
  const topicSelectorRef = useRef<HTMLDivElement>(null);
  const languageSelectorRef = useRef<HTMLDivElement>(null);
  const difficultySelectorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (topicSelectorRef.current && !topicSelectorRef.current.contains(event.target as Node)) setIsTopicSelectorOpen(false);
      if (languageSelectorRef.current && !languageSelectorRef.current.contains(event.target as Node)) setIsLanguageSelectorOpen(false);
      if (difficultySelectorRef.current && !difficultySelectorRef.current.contains(event.target as Node)) setIsDifficultySelectorOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim() === '') {
      setError('Please select or enter a topic.');
      return;
    }
    setError('');
    onGenerate(topic, language, gameMode, difficulty);
  };
  
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] p-4">
      <div className="w-full max-w-2xl text-center">
        <h2 className="text-4xl font-extrabold text-white sm:text-5xl md:text-6xl">
          Create Your Pro-Level Quiz
        </h2>
        <p className="mt-4 max-w-xl mx-auto text-lg text-slate-300">
          Choose your mode, select a topic, and our AI will generate 50 high-quality MCQs for you.
        </p>
        
        <div className="mt-10">
            <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
                <button 
                    onClick={() => setGameMode('solo')}
                    className={`flex flex-col items-center justify-center p-6 rounded-lg border-2 transition-all duration-200 ${gameMode === 'solo' ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-700 bg-slate-800 hover:bg-slate-700'}`}
                >
                    <UserIcon className="w-8 h-8 mb-2" />
                    <span className="font-semibold">Single Player</span>
                </button>
                 <button 
                    onClick={() => setGameMode('multiplayer')}
                    className={`flex flex-col items-center justify-center p-6 rounded-lg border-2 transition-all duration-200 ${gameMode === 'multiplayer' ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-700 bg-slate-800 hover:bg-slate-700'}`}
                >
                    <UsersIcon className="w-8 h-8 mb-2" />
                    <span className="font-semibold">Multiplayer</span>
                </button>
            </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div>
              <label className="block text-lg font-semibold text-slate-100 mb-3 text-left">
                1. Select Topic
              </label>
              <div className="relative" ref={topicSelectorRef}>
                <button
                    type="button"
                    onClick={() => setIsTopicSelectorOpen(!isTopicSelectorOpen)}
                    className="w-full flex justify-between items-center text-left px-5 py-3 text-lg text-white bg-slate-800 border border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    disabled={isLoading}
                    aria-haspopup="listbox"
                    aria-expanded={isTopicSelectorOpen}
                >
                    <span className={topic ? 'text-white' : 'text-slate-400'}>{topic || 'Select or search for a topic...'}</span>
                    <ChevronDownIcon className={`h-5 w-5 text-slate-400 transition-transform duration-200 ${isTopicSelectorOpen ? 'transform rotate-180' : ''}`} />
                </button>

                {isTopicSelectorOpen && (
                    <div className="absolute z-20 w-full mt-2 bg-slate-800 border border-slate-600 rounded-md shadow-lg p-4 animate-fade-in-down">
                        <div className="relative mb-4">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-4">
                                <SearchIcon className="h-5 w-5 text-slate-400" />
                            </span>
                            <input
                                type="text"
                                value={topic}
                                onChange={(e) => {
                                    setTopic(e.target.value);
                                    setSelectedPreset(''); 
                                }}
                                placeholder="Search or type any topic..."
                                className="w-full pl-12 pr-5 py-3 text-lg text-white bg-slate-900 border border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                autoFocus
                            />
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {POPULAR_TOPICS.map(t => (
                                <button
                                    key={t}
                                    type="button"
                                    onClick={() => {
                                        setSelectedPreset(t);
                                        setTopic(t);
                                        setIsTopicSelectorOpen(false);
                                    }}
                                    className={`text-center p-3 rounded-lg border-2 transition-all duration-200 font-medium ${selectedPreset === t ? 'border-indigo-500 bg-indigo-500/10 text-white' : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-700'}`}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
               </div>
            </div>
            
            <div>
              <label className="block text-lg font-semibold text-slate-100 mb-3 text-left">
                2. Choose Options
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 {/* Language Selector */}
                <div className="relative" ref={languageSelectorRef}>
                    <button
                    type="button"
                    onClick={() => setIsLanguageSelectorOpen(!isLanguageSelectorOpen)}
                    className="w-full flex justify-between items-center text-left px-5 py-3 text-lg text-white bg-slate-800 border border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    disabled={isLoading}
                    aria-haspopup="listbox"
                    aria-expanded={isLanguageSelectorOpen}
                    >
                    <span>{LANGUAGES.find(l => l.value === language)?.label}</span>
                    <ChevronDownIcon className={`h-5 w-5 text-slate-400 transition-transform duration-200 ${isLanguageSelectorOpen ? 'transform rotate-180' : ''}`} />
                    </button>
                    {isLanguageSelectorOpen && (
                    <div className="absolute z-10 w-full mt-2 bg-slate-800 border border-slate-600 rounded-md shadow-lg p-2 animate-fade-in-down">
                        <ul className="space-y-1">
                        {LANGUAGES.map(lang => (
                            <li key={lang.value}>
                            <button
                                type="button"
                                onClick={() => {
                                setLanguage(lang.value);
                                setIsLanguageSelectorOpen(false);
                                }}
                                className={`w-full text-left p-3 rounded-md font-medium text-lg transition-colors duration-200 ${language === lang.value ? 'bg-indigo-500/20 text-white' : 'text-slate-300 hover:bg-slate-700'}`}
                            >
                                {lang.label}
                            </button>
                            </li>
                        ))}
                        </ul>
                    </div>
                    )}
                </div>

                {/* Difficulty Selector */}
                <div className="relative" ref={difficultySelectorRef}>
                    <button
                    type="button"
                    onClick={() => setIsDifficultySelectorOpen(!isDifficultySelectorOpen)}
                    className="w-full flex justify-between items-center text-left px-5 py-3 text-lg text-white bg-slate-800 border border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    disabled={isLoading}
                    aria-haspopup="listbox"
                    aria-expanded={isDifficultySelectorOpen}
                    >
                    <span>{difficulty}</span>
                    <ChevronDownIcon className={`h-5 w-5 text-slate-400 transition-transform duration-200 ${isDifficultySelectorOpen ? 'transform rotate-180' : ''}`} />
                    </button>
                    {isDifficultySelectorOpen && (
                    <div className="absolute z-10 w-full mt-2 bg-slate-800 border border-slate-600 rounded-md shadow-lg p-2 animate-fade-in-down">
                        <ul className="space-y-1">
                        {DIFFICULTIES.map(diff => (
                            <li key={diff}>
                            <button
                                type="button"
                                onClick={() => {
                                setDifficulty(diff);
                                setIsDifficultySelectorOpen(false);
                                }}
                                className={`w-full text-left p-3 rounded-md font-medium text-lg transition-colors duration-200 ${difficulty === diff ? 'bg-indigo-500/20 text-white' : 'text-slate-300 hover:bg-slate-700'}`}
                            >
                                {diff}
                            </button>
                            </li>
                        ))}
                        </ul>
                    </div>
                    )}
                </div>
              </div>
            </div>
          
            <div className="pt-2">
              <button
                type="submit"
                className="w-full sm:w-auto px-8 py-3 text-lg font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                disabled={isLoading || topic.trim() === ''}
              >
                Generate Quiz
              </button>
            </div>
            {error && <p className="text-red-400 mt-2">{error}</p>}
        </form>
      </div>
    </div>
  );
};