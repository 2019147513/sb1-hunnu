/*
  # Airline Crew Scheduling System

  1. New Tables
    - `crew_members`
      - `id` (uuid, primary key, references auth.users)
      - `full_name` (text, crew member's full name)
      - `role` (text, crew role: pilot, copilot, flight_attendant)
      - `employee_id` (text, unique employee identifier)
      - `phone` (text, contact number)
      - `email` (text, email address)
      - `is_active` (boolean, whether crew member is active)
      - `created_at` (timestamptz, creation timestamp)
      
    - `flights`
      - `id` (uuid, primary key)
      - `flight_number` (text, unique flight identifier)
      - `origin` (text, departure airport code)
      - `destination` (text, arrival airport code)
      - `departure_time` (timestamptz, scheduled departure)
      - `arrival_time` (timestamptz, scheduled arrival)
      - `aircraft_type` (text, aircraft model)
      - `status` (text, flight status: scheduled, in_progress, completed, cancelled)
      - `created_at` (timestamptz, creation timestamp)
      
    - `crew_assignments`
      - `id` (uuid, primary key)
      - `flight_id` (uuid, references flights)
      - `crew_member_id` (uuid, references crew_members)
      - `assigned_role` (text, role for this specific flight)
      - `assigned_at` (timestamptz, when assignment was made)
      - `assigned_by` (uuid, references auth.users - admin who made assignment)
      
  2. Security
    - Enable RLS on all tables
    - Authenticated users can view all crew members and flights
    - Authenticated users can view their own assignments
    - Only admins can create/update/delete records
*/

-- Create crew_members table
CREATE TABLE IF NOT EXISTS crew_members (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('pilot', 'copilot', 'flight_attendant', 'admin')),
  employee_id text UNIQUE NOT NULL,
  phone text,
  email text NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE crew_members ENABLE ROW LEVEL SECURITY;

-- Create flights table
CREATE TABLE IF NOT EXISTS flights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  flight_number text UNIQUE NOT NULL,
  origin text NOT NULL,
  destination text NOT NULL,
  departure_time timestamptz NOT NULL,
  arrival_time timestamptz NOT NULL,
  aircraft_type text NOT NULL,
  status text DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE flights ENABLE ROW LEVEL SECURITY;

-- Create crew_assignments table
CREATE TABLE IF NOT EXISTS crew_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  flight_id uuid NOT NULL REFERENCES flights(id) ON DELETE CASCADE,
  crew_member_id uuid NOT NULL REFERENCES crew_members(id) ON DELETE CASCADE,
  assigned_role text NOT NULL,
  assigned_at timestamptz DEFAULT now(),
  assigned_by uuid REFERENCES auth.users(id),
  UNIQUE(flight_id, crew_member_id)
);

ALTER TABLE crew_assignments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for crew_members
CREATE POLICY "Authenticated users can view crew members"
  ON crew_members FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can view own profile"
  ON crew_members FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON crew_members FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can insert crew members"
  ON crew_members FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM crew_members
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update crew members"
  ON crew_members FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM crew_members
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM crew_members
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for flights
CREATE POLICY "Authenticated users can view flights"
  ON flights FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert flights"
  ON flights FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM crew_members
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update flights"
  ON flights FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM crew_members
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM crew_members
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can delete flights"
  ON flights FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM crew_members
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for crew_assignments
CREATE POLICY "Authenticated users can view assignments"
  ON crew_assignments FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert assignments"
  ON crew_assignments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM crew_members
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update assignments"
  ON crew_assignments FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM crew_members
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM crew_members
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can delete assignments"
  ON crew_assignments FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM crew_members
      WHERE id = auth.uid() AND role = 'admin'
    )
  );