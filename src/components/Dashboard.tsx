import React from 'react';
import { UserProfile, FoodEntry } from '../types';
import { calculateTDEE, getTodayDateString } from '../utils/calculations';
import { AddFood } from './AddFood';
import { WeeklyChart, DailyMacroChart } from './Chart';
import { WaterTracker } from './WaterTracker';
import { Flame, Utensils, Trash2, Settings, Moon, Sun, Activity, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardProps {
  profile: UserProfile;
  entries: FoodEntry[];
  onAddEntry: (entry: FoodEntry) => void;
  onDeleteEntry: (id: string) => void;
  onOpenSettings: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export function Dashboard({ profile, entries, onAddEntry, onDeleteEntry, onOpenSettings, isDarkMode, toggleDarkMode }: DashboardProps) {
  const targetCalories = calculateTDEE(profile);
  const todayDate = getTodayDateString();
  const todayEntries = entries.filter((e) => e.date === todayDate);
  const consumedCalories = todayEntries.reduce((sum, e) => sum + e.calories, 0);
  const remainingCalories = Math.max(0, targetCalories - consumedCalories);
  const progressPercentage = Math.min(100, (consumedCalories / targetCalories) * 100);

  const consumedProtein = todayEntries.reduce((sum, e) => sum + e.protein, 0);
  const consumedCarbs = todayEntries.reduce((sum, e) => sum + e.carbs, 0);
  const consumedFat = todayEntries.reduce((sum, e) => sum + e.fat, 0);
  const targetProtein = profile.proteinGoal || 60;
  const proteinProgressPercentage = Math.min(100, (consumedProtein / targetProtein) * 100);

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">
            {profile.name ? `Hello, ${profile.name} 👋` : 'Nutrio'}
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 font-medium">Track your Indian meals effortlessly.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleDarkMode}
            className="p-2.5 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/50 rounded-full transition-all"
            title="Toggle Dark Mode"
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button
            onClick={onOpenSettings}
            className="p-2.5 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/50 rounded-full transition-all"
            title="Settings"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200/50 dark:border-zinc-800 flex flex-col justify-center items-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 dark:from-indigo-900/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative z-10 text-center">
            <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest mb-2 flex items-center justify-center gap-1">
              <Activity className="w-3.5 h-3.5" /> Consumed
            </h3>
            <div className="text-4xl font-bold text-zinc-900 dark:text-white flex items-baseline justify-center gap-1 tracking-tight">
              {consumedCalories} <span className="text-sm font-medium text-zinc-400 dark:text-zinc-500">kcal</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200/50 dark:border-zinc-800 flex flex-col justify-center items-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 dark:from-emerald-900/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative z-10 text-center">
            <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest mb-2 flex items-center justify-center gap-1">
              <Flame className="w-3.5 h-3.5" /> Remaining
            </h3>
            <div className="text-4xl font-bold text-emerald-600 dark:text-emerald-400 flex items-baseline justify-center gap-1 tracking-tight">
              {remainingCalories} <span className="text-sm font-medium text-emerald-400/70 dark:text-emerald-500/70">kcal</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200/50 dark:border-zinc-800 flex flex-col justify-center items-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-50/50 dark:from-cyan-900/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative z-10 text-center">
            <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest mb-2 flex items-center justify-center gap-1">
              <Target className="w-3.5 h-3.5" /> Target
            </h3>
            <div className="text-4xl font-bold text-cyan-600 dark:text-cyan-400 flex items-baseline justify-center gap-1 tracking-tight">
              {targetCalories} <span className="text-sm font-medium text-cyan-400/70 dark:text-cyan-500/70">kcal</span>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bars */}
      <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200/50 dark:border-zinc-800 space-y-6">
        <div>
          <div className="flex justify-between items-end mb-3">
            <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Daily Calories Progress</span>
            <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{Math.round(progressPercentage)}%</span>
          </div>
          <div className="h-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className={`h-full rounded-full ${
                progressPercentage > 100 ? 'bg-rose-500' : 'bg-indigo-500'
              }`}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-end mb-3">
            <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Protein Progress ({consumedProtein}g / {targetProtein}g)</span>
            <span className="text-sm font-bold text-cyan-600 dark:text-cyan-400">{Math.round(proteinProgressPercentage)}%</span>
          </div>
          <div className="h-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${proteinProgressPercentage}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className={`h-full rounded-full ${
                proteinProgressPercentage > 100 ? 'bg-emerald-500' : 'bg-cyan-500'
              }`}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <AddFood onAdd={onAddEntry} />
          
          {/* Today's Meals */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200/50 dark:border-zinc-800">
            <h3 className="text-base font-semibold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
              <Utensils className="w-4 h-4 text-indigo-500" />
              Today's Meals
            </h3>
            
            {todayEntries.length === 0 ? (
              <div className="text-center py-10 text-zinc-500 dark:text-zinc-400">
                <p>No meals added yet today.</p>
                <p className="text-sm mt-1">Add your first meal above!</p>
              </div>
            ) : (
              <ul className="space-y-2">
                <AnimatePresence>
                  {todayEntries.map((entry) => (
                    <motion.li
                      key={entry.id}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex items-center justify-between p-4 bg-zinc-50/50 dark:bg-zinc-800/30 rounded-xl border border-zinc-100 dark:border-zinc-800/50 group"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2.5">
                          <h4 className="font-medium text-zinc-900 dark:text-zinc-100">{entry.foodName}</h4>
                          {entry.category && (
                            <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-zinc-200/50 dark:bg-zinc-700/50 text-zinc-600 dark:text-zinc-300 rounded-md">
                              {entry.category}
                            </span>
                          )}
                        </div>
                        <div className="flex gap-4 text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-1.5">
                          <span className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                            <Flame className="w-3 h-3" />
                            {entry.calories} kcal
                          </span>
                          <span>P: {entry.protein}g</span>
                          <span>C: {entry.carbs}g</span>
                          <span>F: {entry.fat}g</span>
                        </div>
                      </div>
                      <button
                        onClick={() => onDeleteEntry(entry.id)}
                        className="p-2 text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                        title="Delete meal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </div>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <DailyMacroChart protein={consumedProtein} carbs={consumedCarbs} fat={consumedFat} isDarkMode={isDarkMode} />
          <WaterTracker />
          <WeeklyChart entries={entries} targetCalories={targetCalories} isDarkMode={isDarkMode} />
        </div>
      </div>
    </div>
  );
}
