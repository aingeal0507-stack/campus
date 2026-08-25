import { createClient } from '@supabase/supabase-js';

// Kukunin ang URL sa env, o gagamitin ang fallback kung walang laman
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_URL.startsWith('http'))
  ? import.meta.env.VITE_SUPABASE_URL 
  : 'https://jhvsmmsbrndielkwrhthm.supabase.co';

const supabaseKey = import.meta.env.VITE_SUPABASE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpodnNtc2JyndielkwrhthmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE2NTc4MTYsImV4cCI6MjA5NzIzMzgxNn0.OM59nAqSunqTGl5Zc40M-2Wb7XRPaJNK-JYoXXl6t4w';

export const supabase = createClient(supabaseUrl, supabaseKey);