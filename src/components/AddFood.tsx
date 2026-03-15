import React, { useState, useRef } from 'react';
import { estimateFoodNutrition, estimateFoodNutritionFromImage } from '../services/geminiService';
import { FoodEntry } from '../types';
import { getTodayDateString } from '../utils/calculations';
import { Plus, Loader2, Search, Camera, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface AddFoodProps {
  onAdd: (entry: FoodEntry) => void;
}

const hasGeminiApiKey = Boolean(process.env.GEMINI_API_KEY);

export function AddFood({ onAdd }: AddFoodProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Breakfast');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError('');

    try {
      const nutrition = await estimateFoodNutrition(query);
      
      const newEntry: FoodEntry = {
        id: crypto.randomUUID(),
        date: getTodayDateString(),
        foodName: nutrition.foodName,
        calories: nutrition.calories,
        protein: nutrition.protein,
        carbs: nutrition.carbs,
        fat: nutrition.fat,
        timestamp: Date.now(),
        category: category,
      };

      onAdd(newEntry);
      setQuery('');
    } catch (err) {
      console.error(err);
      setError('Failed to estimate calories. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError('');

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          const base64String = (reader.result as string).split(',')[1];
          const nutrition = await estimateFoodNutritionFromImage(base64String, file.type);
          
          const newEntry: FoodEntry = {
            id: crypto.randomUUID(),
            date: getTodayDateString(),
            foodName: nutrition.foodName,
            calories: nutrition.calories,
            protein: nutrition.protein,
            carbs: nutrition.carbs,
            fat: nutrition.fat,
            timestamp: Date.now(),
            category: category,
          };

          onAdd(newEntry);
          setQuery('');
        } catch (err) {
          console.error(err);
          setError('Failed to estimate calories from image. Please try again.');
        } finally {
          setLoading(false);
          if (fileInputRef.current) fileInputRef.current.value = '';
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      setError('Failed to process image.');
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200/50 dark:border-zinc-800">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
          Add Meal
        </h3>
        <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-1 rounded-md">
          <Sparkles className="w-3 h-3" />
          AI Powered
        </span>
      </div>
      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-zinc-400 dark:text-zinc-500" />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g., 2 Roti with Dal Makhani"
            className="w-full pl-10 pr-12 py-2.5 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500"
            disabled={loading}
          />
          <div className="absolute inset-y-0 right-0 pr-2 flex items-center">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              className="p-1.5 text-zinc-400 hover:text-indigo-500 dark:text-zinc-500 dark:hover:text-indigo-400 transition-colors disabled:opacity-50"
              title="Upload food image"
            >
              <Camera className="h-4 w-4" />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/jpeg, image/png, image/webp"
              className="hidden"
            />
          </div>
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-4 py-2.5 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm text-zinc-900 dark:text-white"
          disabled={loading}
        >
          <option value="Breakfast">Breakfast</option>
          <option value="Lunch">Lunch</option>
          <option value="Dinner">Dinner</option>
          <option value="Snack">Snack</option>
        </select>
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-70 flex items-center justify-center gap-2 shadow-sm shadow-indigo-600/20 whitespace-nowrap"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span className="hidden sm:inline">Auto-Estimate</span>
            </>
          )}
        </button>
      </form>
      {!hasGeminiApiKey && (
        <p className="text-amber-600 dark:text-amber-400 text-xs font-medium mt-3">
          Add `GEMINI_API_KEY` in `.env.local` to enable AI meal estimates.
        </p>
      )}
      {error && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-rose-500 text-xs font-medium mt-3"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
}
