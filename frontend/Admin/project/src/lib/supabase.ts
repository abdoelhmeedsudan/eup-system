/**
 * Legacy Supabase client — used only by ContentTab (and legacy dashboard stats/users).
 * Prefer local API services for new features. Pending migration/removal.
 */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'user';
  created_at: string;
  updated_at: string;
};

export type ContentItem = {
  id: string;
  title: string;
  description: string;
  status: 'published' | 'draft' | 'archived';
  created_by: string;
  created_at: string;
  updated_at: string;
};
