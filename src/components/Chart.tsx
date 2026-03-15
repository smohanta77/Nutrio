import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { FoodEntry } from '../types';

interface ChartProps {
  entries: FoodEntry[];
  targetCalories: number;
  isDarkMode: boolean;
}

export function WeeklyChart({ entries, targetCalories, isDarkMode }: ChartProps) {
  // Group entries by date for the last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return dateStr;
  }).reverse();

  const data = last7Days.map((date) => {
    const dayEntries = entries.filter((e) => e.date === date);
    const totalCalories = dayEntries.reduce((sum, e) => sum + e.calories, 0);
    
    // Format date for display (e.g., "Mon 12")
    const d = new Date(date);
    const displayDate = d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });

    return {
      date: displayDate,
      calories: totalCalories,
    };
  });

  return (
    <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200/50 dark:border-zinc-800">
      <h3 className="text-base font-semibold text-zinc-900 dark:text-white mb-6">Weekly Overview</h3>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#27272a' : '#f4f4f5'} />
            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: isDarkMode ? '#a1a1aa' : '#71717a', fontSize: 12 }} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: isDarkMode ? '#a1a1aa' : '#71717a', fontSize: 12 }} />
            <Tooltip
              cursor={{ fill: isDarkMode ? '#27272a' : '#f4f4f5' }}
              contentStyle={{ 
                borderRadius: '12px', 
                border: '1px solid',
                borderColor: isDarkMode ? '#3f3f46' : '#e4e4e7',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                backgroundColor: isDarkMode ? '#18181b' : '#ffffff',
                color: isDarkMode ? '#f4f4f5' : '#18181b'
              }}
            />
            <ReferenceLine y={targetCalories} stroke="#06b6d4" strokeDasharray="3 3" label={{ position: 'top', value: 'Target', fill: '#06b6d4', fontSize: 12 }} />
            <Bar dataKey="calories" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={40} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

interface MacroChartProps {
  protein: number;
  carbs: number;
  fat: number;
  isDarkMode: boolean;
}

export function DailyMacroChart({ protein, carbs, fat, isDarkMode }: MacroChartProps) {
  // Convert to calories for a more accurate energy breakdown
  // Protein: 4 kcal/g, Carbs: 4 kcal/g, Fat: 9 kcal/g
  const proteinCals = protein * 4;
  const carbsCals = carbs * 4;
  const fatCals = fat * 9;
  const totalCals = proteinCals + carbsCals + fatCals;

  const data = [
    { name: 'Protein', value: proteinCals, grams: protein, color: '#06b6d4' }, // cyan-500
    { name: 'Carbs', value: carbsCals, grams: carbs, color: '#8b5cf6' },   // violet-500
    { name: 'Fat', value: fatCals, grams: fat, color: '#f59e0b' },       // amber-500
  ];

  const hasData = totalCals > 0;

  const emptyData = [
    { name: 'Empty', value: 1, color: isDarkMode ? '#27272a' : '#f4f4f5' }
  ];

  const renderTooltip = (props: any) => {
    const { active, payload } = props;
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      if (data.name === 'Empty') return null;
      return (
        <div className="bg-white dark:bg-zinc-900 p-3 rounded-xl shadow-lg border border-zinc-200 dark:border-zinc-800 text-sm">
          <p className="font-semibold text-zinc-900 dark:text-white mb-1">{data.name}</p>
          <p className="text-zinc-600 dark:text-zinc-400">{Math.round(data.grams)}g</p>
          <p className="text-zinc-500 dark:text-zinc-500 text-xs mt-0.5">{Math.round(data.value)} kcal</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200/50 dark:border-zinc-800">
      <h3 className="text-base font-semibold text-zinc-900 dark:text-white mb-2">Daily Macros</h3>
      <div className="h-64 w-full relative">
        {!hasData && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
            <span className="text-sm font-medium text-zinc-400 dark:text-zinc-500">No meals logged</span>
          </div>
        )}
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={hasData ? data : emptyData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={hasData ? 5 : 0}
              dataKey="value"
              stroke="none"
            >
              {(hasData ? data : emptyData).map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            {hasData && <Tooltip content={renderTooltip} />}
            {hasData && (
              <Legend 
                verticalAlign="bottom" 
                height={36}
                iconType="circle"
                formatter={(value, entry: any) => (
                  <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300 ml-1">
                    {value} <span className="text-xs text-zinc-400 dark:text-zinc-500">({Math.round(entry.payload.grams)}g)</span>
                  </span>
                )}
              />
            )}
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
