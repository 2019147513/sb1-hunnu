import { useEffect, useState } from 'react';
import { supabase, Flight, CrewMember, CrewAssignment } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Plus, Trash2 } from 'lucide-react';

type FlightWithAssignments = Flight & {
  assignments: (CrewAssignment & { crew_member: CrewMember })[];
};

export default function CrewAssignments() {
  const { user } = useAuth();
  const [flights, setFlights] = useState<FlightWithAssignments[]>([]);
  const [crew, setCrew] = useState<CrewMember[]>([]);
  const [selectedFlight, setSelectedFlight] = useState<string>('');
  const [selectedCrewMember, setSelectedCrewMember] = useState<string>('');
  const [assignedRole, setAssignedRole] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);

    const [flightsResult, crewResult] = await Promise.all([
      supabase
        .from('flights')
        .select(`
          *,
          crew_assignments (
            *,
            crew_member:crew_members (*)
          )
        `)
        .eq('status', 'scheduled')
        .order('departure_time'),
      supabase
        .from('crew_members')
        .select('*')
        .eq('is_active', true)
        .order('full_name'),
    ]);

    if (!flightsResult.error && flightsResult.data) {
      setFlights(flightsResult.data.map(f => ({
        ...f,
        assignments: f.crew_assignments as (CrewAssignment & { crew_member: CrewMember })[]
      })));
    }

    if (!crewResult.error && crewResult.data) {
      setCrew(crewResult.data);
    }

    setLoading(false);
  }

  async function handleAssignCrew(e: React.FormEvent) {
    e.preventDefault();

    if (!selectedFlight || !selectedCrewMember || !assignedRole) {
      return;
    }

    const { error } = await supabase
      .from('crew_assignments')
      .insert({
        flight_id: selectedFlight,
        crew_member_id: selectedCrewMember,
        assigned_role: assignedRole,
        assigned_by: user?.id || null,
      });

    if (!error) {
      setSelectedFlight('');
      setSelectedCrewMember('');
      setAssignedRole('');
      loadData();
    }
  }

  async function handleRemoveAssignment(assignmentId: string) {
    const { error } = await supabase
      .from('crew_assignments')
      .delete()
      .eq('id', assignmentId);

    if (!error) {
      loadData();
    }
  }

  function formatDateTime(dateString: string) {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Crew Assignments</h2>
        <p className="text-gray-600 mt-1">Assign crew members to scheduled flights</p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Assign Crew to Flight</h3>
        <form onSubmit={handleAssignCrew} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Flight
            </label>
            <select
              value={selectedFlight}
              onChange={(e) => setSelectedFlight(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
            >
              <option value="">Choose flight...</option>
              {flights.map((flight) => (
                <option key={flight.id} value={flight.id}>
                  {flight.flight_number} - {flight.origin} → {flight.destination}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Crew Member
            </label>
            <select
              value={selectedCrewMember}
              onChange={(e) => {
                setSelectedCrewMember(e.target.value);
                const member = crew.find(c => c.id === e.target.value);
                if (member) {
                  setAssignedRole(member.role);
                }
              }}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
            >
              <option value="">Choose crew...</option>
              {crew.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.full_name} ({member.role})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Role for Flight
            </label>
            <select
              value={assignedRole}
              onChange={(e) => setAssignedRole(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
            >
              <option value="">Select role...</option>
              <option value="pilot">Pilot</option>
              <option value="copilot">Co-Pilot</option>
              <option value="flight_attendant">Flight Attendant</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span>Assign</span>
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-6">
        {flights.map((flight) => (
          <div key={flight.id} className="border border-gray-200 rounded-lg p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{flight.flight_number}</h3>
                <p className="text-sm text-gray-600">
                  {flight.origin} → {flight.destination} • {formatDateTime(flight.departure_time)}
                </p>
              </div>
              <span className="text-sm font-medium text-gray-500">
                {flight.assignments.length} crew assigned
              </span>
            </div>

            {flight.assignments.length > 0 ? (
              <div className="space-y-2">
                {flight.assignments.map((assignment) => (
                  <div
                    key={assignment.id}
                    className="flex items-center justify-between bg-gray-50 px-4 py-3 rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-semibold text-sm">
                          {assignment.crew_member.full_name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{assignment.crew_member.full_name}</p>
                        <p className="text-sm text-gray-600">
                          {assignment.assigned_role.replace('_', ' ')} • {assignment.crew_member.employee_id}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveAssignment(assignment.id)}
                      className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-gray-500 text-sm">
                No crew assigned to this flight yet
              </div>
            )}
          </div>
        ))}
      </div>

      {flights.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No scheduled flights available for assignment
        </div>
      )}
    </div>
  );
}
