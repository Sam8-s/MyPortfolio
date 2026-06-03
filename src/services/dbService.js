import { isSupabaseConfigured } from './supabase';
import { mockDriver } from './mockDriver';
import { supabaseDriver } from './supabaseDriver';

export const isDemoMode = !isSupabaseConfigured;

// Automatically select the active driver.
// If Supabase keys are configured, use the real supabaseDriver; otherwise, fall back to mockDriver.
export const dbService = isDemoMode ? mockDriver : supabaseDriver;

console.log(`[Database Interface] Initialized in ${isDemoMode ? 'DEMO / LOCAL STORAGE' : 'SUPABASE PRODUCTION'} mode.`);
