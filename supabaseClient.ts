import { createClient } from '@supabase/supabase-js'

// REPLACE THE TEXT inside the quotes with your actual keys from Supabase website
const supabaseUrl = "https://bwhrkyecusaegdzdqpjy.supabase.co"
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ3aHJreWVjdXNhZWdkemRxcGp5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ1Nzg0MzAsImV4cCI6MjA4MDE1NDQzMH0.xzi96xwkpYkZ5K37ANAyJZXEsh8pv0ZBOiY2uWqz8GE"

export const supabase = createClient(supabaseUrl, supabaseKey)