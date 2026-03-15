import React, { useState, useRef } from 'react';
import { UserProfile } from '../types';
import { motion } from 'motion/react';
import { calculateProteinGoal } from '../utils/calculations';
import { Download, Upload, Moon, Sun } from 'lucide-react';

interface ProfileSetupProps {
  initialProfile?: UserProfile | null;
  onSave: (profile: UserProfile) => void;
  isDarkMode?: boolean;
  toggleDarkMode?: () => void;
}

export function ProfileSetup({ initialProfile, onSave, isDarkMode, toggleDarkMode }: ProfileSetupProps) {
  const [profile, setProfile] = useState<UserProfile>(
    initialProfile || {
      name: '',
      age: 25,
      weight: 70,
      height: 170,
      gender: 'male',
      activityLevel: 'light',
      goal: 'maintain',
      proteinGoal: 60,
    }
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile((prev) => ({
      ...prev,
      [name]: ['age', 'weight', 'height', 'proteinGoal'].includes(name) ? Number(value) : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(profile);
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [exportOptions, setExportOptions] = useState({
    profile: true,
    entries: true,
    water: true,
  });

  const handleAutoCalculateProtein = () => {
    const calculatedProtein = calculateProteinGoal(profile);
    setProfile((prev) => ({
      ...prev,
      proteinGoal: calculatedProtein,
    }));
  };

  const handleExportData = () => {
    if (!exportOptions.profile && !exportOptions.entries && !exportOptions.water) {
      alert('Please select at least one data type to export.');
      return;
    }

    const data: Record<string, string | null> = {
      darkMode: localStorage.getItem('desiDietDarkMode'),
    };
    
    if (exportOptions.profile) data.profile = localStorage.getItem('desiDietProfile');
    if (exportOptions.entries) data.entries = localStorage.getItem('desiDietEntries');
    if (exportOptions.water) data.water = localStorage.getItem('desiDietWater');

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nutrio-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!exportOptions.profile && !exportOptions.entries && !exportOptions.water) {
      alert('Please select at least one data type to import.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const result = event.target?.result as string;
        const data = JSON.parse(result);
        
        let importedAnything = false;
        if (exportOptions.profile && data.profile) { localStorage.setItem('desiDietProfile', data.profile); importedAnything = true; }
        if (exportOptions.entries && data.entries) { localStorage.setItem('desiDietEntries', data.entries); importedAnything = true; }
        if (exportOptions.water && data.water) { localStorage.setItem('desiDietWater', data.water); importedAnything = true; }
        if (data.darkMode) localStorage.setItem('desiDietDarkMode', data.darkMode);
        
        if (importedAnything) {
          alert('Data imported successfully! The app will now reload to apply changes.');
          window.location.reload();
        } else {
          alert('No matching data found in the backup file for the selected options.');
        }
      } catch (err) {
        console.error('Failed to parse backup file', err);
        alert('Invalid backup file. Please try again.');
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-md mx-auto bg-white dark:bg-zinc-900 p-8 rounded-3xl shadow-xl shadow-zinc-200/50 dark:shadow-none border border-zinc-100 dark:border-zinc-800 relative"
    >
      {toggleDarkMode && (
        <button
          onClick={toggleDarkMode}
          type="button"
          className="absolute top-6 right-6 p-2 text-zinc-400 hover:text-zinc-900 dark:text-zinc-500 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-all"
          title="Toggle Dark Mode"
        >
          {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      )}
      <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-6 text-center tracking-tight">
        {initialProfile ? 'Update Profile' : 'Set Up Your Profile'}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Name</label>
          <input
            type="text"
            name="name"
            value={profile.name || ''}
            onChange={handleChange}
            placeholder="What should we call you?"
            className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm text-zinc-900 dark:text-white transition-all"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Age</label>
            <input
              type="number"
              name="age"
              value={profile.age}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm text-zinc-900 dark:text-white transition-all"
              required
              min="10"
              max="120"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Gender</label>
            <select
              name="gender"
              value={profile.gender}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm text-zinc-900 dark:text-white transition-all"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Weight (kg)</label>
            <input
              type="number"
              name="weight"
              value={profile.weight}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm text-zinc-900 dark:text-white transition-all"
              required
              min="30"
              max="300"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Height (cm)</label>
            <input
              type="number"
              name="height"
              value={profile.height}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm text-zinc-900 dark:text-white transition-all"
              required
              min="100"
              max="250"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Activity Level</label>
          <select
            name="activityLevel"
            value={profile.activityLevel}
            onChange={handleChange}
            className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm text-zinc-900 dark:text-white transition-all"
          >
            <option value="sedentary">Sedentary (Little or no exercise)</option>
            <option value="light">Light (Exercise 1-3 days/week)</option>
            <option value="moderate">Moderate (Exercise 3-5 days/week)</option>
            <option value="active">Active (Exercise 6-7 days/week)</option>
            <option value="very_active">Very Active (Hard exercise/physical job)</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Goal</label>
            <select
              name="goal"
              value={profile.goal}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm text-zinc-900 dark:text-white transition-all"
            >
              <option value="lose">Lose Weight</option>
              <option value="extreme_lose">Extreme Lose Weight</option>
              <option value="maintain">Maintain Weight</option>
              <option value="gain">Gain Weight</option>
            </select>
          </div>
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">Protein Goal (g)</label>
              <button
                type="button"
                onClick={handleAutoCalculateProtein}
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-bold transition-colors"
              >
                Auto-calc
              </button>
            </div>
            <input
              type="number"
              name="proteinGoal"
              value={profile.proteinGoal || 60}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm text-zinc-900 dark:text-white transition-all"
              required
              min="10"
              max="500"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-colors mt-8 shadow-sm shadow-indigo-600/20"
        >
          {initialProfile ? 'Save Changes' : 'Start Tracking'}
        </button>
      </form>

      {initialProfile && (
        <div className="mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-800">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-white mb-4">Data Management</h3>
          
          <div className="mb-5 flex flex-wrap gap-4">
            <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={exportOptions.profile}
                onChange={() => setExportOptions(prev => ({ ...prev, profile: !prev.profile }))}
                className="w-4 h-4 text-indigo-600 rounded border-zinc-300 focus:ring-indigo-500 dark:border-zinc-600 dark:bg-zinc-700"
              />
              Profile
            </label>
            <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={exportOptions.entries}
                onChange={() => setExportOptions(prev => ({ ...prev, entries: !prev.entries }))}
                className="w-4 h-4 text-indigo-600 rounded border-zinc-300 focus:ring-indigo-500 dark:border-zinc-600 dark:bg-zinc-700"
              />
              Food Entries
            </label>
            <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={exportOptions.water}
                onChange={() => setExportOptions(prev => ({ ...prev, water: !prev.water }))}
                className="w-4 h-4 text-indigo-600 rounded border-zinc-300 focus:ring-indigo-500 dark:border-zinc-600 dark:bg-zinc-700"
              />
              Water Intake
            </label>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleExportData}
              className="flex-1 flex items-center justify-center gap-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 py-2.5 rounded-xl text-sm font-medium hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 flex items-center justify-center gap-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 py-2.5 rounded-xl text-sm font-medium hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
            >
              <Upload className="w-4 h-4" />
              Import
            </button>
            <input
              type="file"
              accept=".json"
              ref={fileInputRef}
              onChange={handleImportData}
              className="hidden"
            />
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-4 text-center">
            Select the data you want to include, then export to a JSON file or import from an existing backup.
          </p>
        </div>
      )}
    </motion.div>
  );
}
