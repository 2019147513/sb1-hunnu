import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type CrewMember = {
  id: string;
  full_name: string;
  role: 'pilot' | 'copilot' | 'flight_attendant' | 'admin';
  employee_id: string;
  phone: string | null;
  email: string;
  is_active: boolean;
  created_at: string;
};

export type Flight = {
  id: string;
  flight_number: string;
  origin: string;
  destination: string;
  departure_time: string;
  arrival_time: string;
  aircraft_type: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  created_at: string;
};

export type CrewAssignment = {
  id: string;
  flight_id: string;
  crew_member_id: string;
  assigned_role: string;
  assigned_at: string;
  assigned_by: string | null;
};
