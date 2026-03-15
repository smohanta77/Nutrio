import React, { useState, useEffect } from 'react';
import { UserProfile, FoodEntry } from './types';
import { ProfileSetup } from './components/ProfileSetup';
import { Dashboard } from './components/Dashboard';

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedDarkMode = localStorage.getItem('desiDietDarkMode');
    if (savedDarkMode !== null) {
      return JSON.parse(savedDarkMode);
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    // Load data from localStorage on mount
    const savedProfile = localStorage.getItem('desiDietProfile');
    const savedEntries = localStorage.getItem('desiDietEntries');

    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    }
    if (savedEntries) {
      setEntries(JSON.parse(savedEntries));
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem('desiDietDarkMode', JSON.stringify(newMode));
  };

  const handleSaveProfile = (newProfile: UserProfile) => {
    setProfile(newProfile);
    localStorage.setItem('desiDietProfile', JSON.stringify(newProfile));
    setIsSettingsOpen(false);
  };

  const handleAddEntry = (entry: FoodEntry) => {
    const newEntries = [entry, ...entries];
    setEntries(newEntries);
    localStorage.setItem('desiDietEntries', JSON.stringify(newEntries));
  };

  const handleDeleteEntry = (id: string) => {
    const newEntries = entries.filter((e) => e.id !== id);
    setEntries(newEntries);
    localStorage.setItem('desiDietEntries', JSON.stringify(newEntries));
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
        <div className="animate-pulse text-indigo-500 font-medium tracking-wide">Loading...</div>
      </div>
    );
  }

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans selection:bg-indigo-200 dark:selection:bg-indigo-900 transition-colors duration-200">
        {(!profile || isSettingsOpen) ? (
          <div className="min-h-screen flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative">
            {isSettingsOpen && (
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="absolute top-6 left-6 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
              >
                Cancel
              </button>
            )}
            <ProfileSetup 
              initialProfile={profile} 
              onSave={handleSaveProfile} 
              isDarkMode={isDarkMode}
              toggleDarkMode={toggleDarkMode}
            />
          </div>
        ) : (
          <Dashboard
            profile={profile}
            entries={entries}
            onAddEntry={handleAddEntry}
            onDeleteEntry={handleDeleteEntry}
            onOpenSettings={() => setIsSettingsOpen(true)}
            isDarkMode={isDarkMode}
            toggleDarkMode={toggleDarkMode}
          />
        )}
      </div>
    </div>
  );
}
