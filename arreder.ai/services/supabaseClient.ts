import { createClient } from '@supabase/supabase-js';

// 1. Project URL
const supabaseUrl = process.env.SUPABASE_URL || 'https://yqbdhregcwpvstdjsukp.supabase.co';

// 2. Anon / Public Key
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlxYmRocmVnY3dwdnN0ZGpzdWtwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEwNTYyMzMsImV4cCI6MjA4NjYzMjIzM30.2WZWuM9Z4x3d86ecb4X54MYoHzWfcuRF_7sU_aVClgw';

// Rimuoviamo i controlli "!==" che bloccavano l'inizializzazione con le tue chiavi reali.
// Ora basta che le stringhe esistano e non siano vuote.
const isConfigured = 
  supabaseUrl && 
  supabaseUrl.length > 0 &&
  supabaseKey && 
  supabaseKey.length > 0;

export const supabase = isConfigured
  ? createClient(supabaseUrl, supabaseKey) 
  : null;