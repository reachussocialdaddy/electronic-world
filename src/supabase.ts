import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ncfmibrrvwthbhtfwmol.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5jZm1pYnJydnd0aGJodGZ3bW9sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2ODM1NzcsImV4cCI6MjA4MjI1OTU3N30.Nb7ADYpjVqzhYyguP0Gt_ampIQBz2YNIx-z2ZyuFrbI';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
