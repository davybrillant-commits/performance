import React from 'react';
import { Star } from 'lucide-react';

export interface PerformanceLevel {
  text: string;
  color: string;
  bg: string;
}

export function getPerformanceLevel(progress: number): PerformanceLevel {
  if (progress >= 100) return { text: 'Excellent', color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' };
  if (progress >= 80) return { text: 'Bon', color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20' };
  return { text: 'A ameliorer', color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' };
}

export function getPerformanceColor(percentage: number): string {
  if (percentage >= 100) return 'text-green-600';
  if (percentage >= 80) return 'text-orange-500';
  return 'text-red-500';
}

export function getPerformanceBarColor(percentage: number): string {
  if (percentage >= 100) return 'bg-green-500';
  if (percentage >= 80) return 'bg-orange-500';
  return 'bg-red-500';
}

export function getPerformanceGradient(percentage: number): string {
  if (percentage >= 100) return 'bg-gradient-to-r from-green-400 to-green-500';
  if (percentage >= 80) return 'bg-gradient-to-r from-orange-400 to-orange-500';
  return 'bg-gradient-to-r from-red-400 to-red-500';
}

export function calculatePerformance(validatedSales: number, target: number): number {
  return target > 0 ? (validatedSales / target) * 100 : 0;
}

export function getRankColor(rank: number): string {
  if (rank === 1) return 'bg-gradient-to-r from-yellow-400 to-yellow-500';
  if (rank === 2) return 'bg-gradient-to-r from-gray-300 to-gray-400';
  if (rank === 3) return 'bg-gradient-to-r from-orange-400 to-orange-500';
  return 'bg-gradient-to-r from-blue-500 to-blue-600';
}

export function getRankIcon(rank: number): React.ReactElement {
  if (rank <= 3) return <Star className="w-4 h-4 text-white" />;
  return <span className="text-white font-bold text-sm">{rank}</span>;
}
