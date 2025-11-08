// FIX: Import React to make React.FC type available.
import React from 'react';

export enum Page {
  Dashboard = 'Dashboard',
  Leaks = 'Leaks',
  Reports = 'Reports',
  Settings = 'Settings',
}

export interface User {
  uid: string;
  email: string | null;
}

export interface UserProfile {
  name: string;
  city: string;
  familySize: number;
  waterSource: string;
  goal: number; // Percentage goal
}

export type Theme = 'light' | 'dark';

export interface Leak {
  id: string;
  location: string;
  severity: 'Low' | 'Medium' | 'High';
  distance: string; // e.g., "15m from main valve"
  timestamp: Date;
  status: 'Active' | 'Fixed';
}

export interface UsageData {
  day: string;
  usage: number; // in liters
  wastage: number; // in liters
}

export interface HistoricalUsageData {
  date: string; // YYYY-MM-DD
  usage: number;
  leakAlerts: number;
  aiSuggestions: string[];
}

export interface ChatMessage {
    id: string;
    text: string;
    sender: 'user' | 'bot';
}

export interface Badge {
    id: string;
    name: string;
    description: string;
    icon: React.FC;
}

export interface AIInsight {
    predictedUsage: number;
    confidence: number; // percentage
    anomaly: string | null;
}

export interface ForecastInput {
    householdSize: number;
    season: 'Spring' | 'Summer' | 'Autumn' | 'Winter';
    weather: 'Sunny' | 'Rainy' | 'Cloudy';
}

export interface ForecastResult {
    predictedUsage: number;
    percentChange: number;
    analysis: string;
    weatherRecommendation: string | null;
}

export interface ApplianceUsage {
    appliance: string;
    usage: number; // in liters
    percentage: number;
    icon: React.FC<{className?: string}>;
    color: string;
}

export interface WeatherData {
  temperature: number; // in Celsius
  condition: 'Sunny' | 'Rainy' | 'Cloudy';
}