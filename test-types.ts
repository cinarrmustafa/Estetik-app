import { Database } from './lib/database.types'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient<Database>('http://localhost', 'anon')
const result = supabase.from('clinics').select('*')
