import React, { useState, useEffect } from 'react';
import { getTodayDateString } from '../utils/calculations';
import { Droplets, Plus, Minus } from 'lucide-react';
import { motion } from 'motion/react';

export function WaterTracker() {
  const [waterIntake, setWaterIntake] = useState(0);
  const dailyGoal = 8; // 8 glasses (approx 2 liters)
  const today = getTodayDateString();

  useEffect(() => {
    const stored = localStorage.getItem('desiDietWater');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed[today] !== undefined) {
          setWaterIntake(parsed[today]);
        }
      } catch (e) {
        console.error('Failed to parse water data', e);
      }
    }
  }, [today]);

  const updateWater = (newAmount: number) => {
    const validAmount = Math.max(0, newAmount);
    setWaterIntake(validAmount);
    
    const stored = localStorage.getItem('desiDietWater');
    let parsed: Record<string, number> = {};
    if (stored) {
      try {
        parsed = JSON.parse(stored);
      } catch (e) {
        parsed = {};
      }
    }
    parsed[today] = validAmount;
    localStorage.setItem('desiDietWater', JSON.stringify(parsed));
  };

  const progressPercentage = Math.min(100, (waterIntake / dailyGoal) * 100);

  return (
    <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200/50 dark:border-zinc-800 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
          <Droplets className="w-4 h-4 text-blue-500" />
          Water Intake
        </h3>
        <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          {waterIntake} / {dailyGoal} glasses
        </span>
      </div>

      <div className="mb-6">
        <div className="flex justify-between items-end mb-2">
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Daily Goal</span>
          <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{Math.round(progressPercentage)}%</span>
        </div>
        <div className="h-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="h-full rounded-full bg-blue-500"
          />
        </div>
      </div>

      <div className="mt-auto flex items-center justify-center gap-4">
        <button
          onClick={() => updateWater(waterIntake - 1)}
          disabled={waterIntake === 0}
          className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 disabled:opacity-50 transition-colors"
          title="Remove 1 glass"
        >
          <Minus className="w-5 h-5" />
        </button>
        
        <div className="flex flex-col items-center justify-center w-16">
          <span className="text-2xl font-bold text-zinc-900 dark:text-white">{waterIntake}</span>
          <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Glasses</span>
        </div>

        <button
          onClick={() => updateWater(waterIntake + 1)}
          className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors"
          title="Add 1 glass"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
