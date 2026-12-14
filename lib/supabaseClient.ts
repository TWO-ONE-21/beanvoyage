import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://vyguofxpodgolidpehox.supabase.co';

export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5Z3VvZnhwb2Rnb2xpZHBlaG94Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY1MTU2MDEsImV4cCI6MjA4MjA5MTYwMX0.cEtUXtabt0V39ryRJ3mlMdxkcwrYUx-UvOvyqvrol8k';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
