import { createClient } from '@supabase/supabase-js'

// Ye wahi URL aur Key hain jo humne Replit mein dale the
const supabaseUrl = 'https://dxbeulejicgvlnghxbyw.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4YmV1bGVqaWNndmxuZ2h4Ynl3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ3MTY2NTEsImV4cCI6MjA5MDI5MjY1MX0.HV-nnX4T05LhLxbGCABsGzHh83VrGHn9ls7iSnNMvkU' // Yahan apni lambi wali Anon Key dalo

export const supabase = createClient(supabaseUrl, supabaseAnonKey)