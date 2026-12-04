import { createClient } from '@supabase/supabase-js'

// Ye wahi URL aur Key hain jo humne Replit mein dale the
const supabaseUrl = 'https://wacbrxdjhgsybfhcfopq.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndhY2JyeGRqaGdzeWJmaGNmb3BxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkyNzU0OTYsImV4cCI6MjEwNDg1MTQ5Nn0.S2jik314WFl-xgZxsGcqJDoelI5Ml-tI9mLWvY5pazc' // Yahan apni lambi wali Anon Key dalo

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
