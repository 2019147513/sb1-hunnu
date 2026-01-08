import { useEffect, useState } from 'react';
import { supabase, Flight, CrewAssignment, CrewMember } from '../lib/supabase';
import { Plane, MapPin, Clock, Plus, X } from 'lucide-react';

type FlightWithCrew = Flight & {
  crew?: (CrewAssignment & { crew_member: CrewMember })[];
};

export default function FlightList({ isAdmin }: { isAdmin: boolean }) {
  const [flights, setFlights] = useState<FlightWithCrew[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newFlight, setNewFlight] = useState({
    flight_number: '',
    origin: '',
    destination: '',
    departure_time: '',
    arrival_time: '',
    aircraft_type: '',
  });

  useEffect(() => {
    loadFlights();
  }, []);

  async function loadFlights() {
    setLoading(true);
    const { data: flightsData, error } = await supabase
      .from('flights')
      .select(`
        *,
        crew_assignments (
          *,
          crew_member:crew_members (*)
        )
      `)
      .order('departure_time');

    if (!error && flightsData) {
      setFlights(flightsData.map(f => ({
        ...f,
        crew: f.crew_assignments as (CrewAssignment & { crew_member: CrewMember })[]
      })));
    }
    setLoading(false);
  }

  async function handleAddFlight(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase
      .from('flights')
      .insert(newFlight);

    if (!error) {
      setShowAddModal(false);
      setNewFlight({
        flight_number: '',
        origin: '',
        destination: '',
        departure_time: '',
        arrival_time: '',
        aircraft_type: '',
      });
      loadFlights();
    }
  }

  function getStatusColor(status: string) {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'in_progress':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Flight Schedule</h2>
          <p className="text-gray-600 mt-1">View and manage upcoming flights</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Add Flight</span>
          </button>
        )}
      </div>

      <div className="space-y-4">
        {flights.map((flight) => (
          <div
            key={flight.id}
            className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <Plane className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{flight.flight_number}</h3>
                  <p className="text-sm text-gray-500">{flight.aircraft_type}</p>
                </div>
              </div>
              <span className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(flight.status)}`}>
                {flight.status.replace('_', ' ').toUpperCase()}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="flex items-center space-x-2 text-gray-700">
                <MapPin className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Origin</p>
                  <p className="font-semibold">{flight.origin}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2 text-gray-700">
                <MapPin className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Destination</p>
                  <p className="font-semibold">{flight.destination}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2 text-gray-700">
                <Clock className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Departure</p>
                  <p className="font-semibold">{formatDateTime(flight.departure_time)}</p>
                </div>
              </div>
            </div>

            {flight.crew && flight.crew.length > 0 && (
              <div className="border-t pt-3">
                <p className="text-sm font-medium text-gray-700 mb-2">Assigned Crew</p>
                <div className="flex flex-wrap gap-2">
                  {flight.crew.map((assignment) => (
                    <div
                      key={assignment.id}
                      className="flex items-center space-x-2 bg-gray-50 px-3 py-1.5 rounded-lg text-sm"
                    >
                      <span className="font-medium">{assignment.crew_member.full_name}</span>
                      <span className="text-gray-500">•</span>
                      <span className="text-gray-600">{assignment.assigned_role}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {flights.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No flights scheduled
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Add New Flight</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleAddFlight} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Flight Number
                </label>
                <input
                  type="text"
                  value={newFlight.flight_number}
                  onChange={(e) => setNewFlight({ ...newFlight, flight_number: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Origin
                  </label>
                  <input
                    type="text"
                    value={newFlight.origin}
                    onChange={(e) => setNewFlight({ ...newFlight, origin: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Destination
                  </label>
                  <input
                    type="text"
                    value={newFlight.destination}
                    onChange={(e) => setNewFlight({ ...newFlight, destination: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Aircraft Type
                </label>
                <input
                  type="text"
                  value={newFlight.aircraft_type}
                  onChange={(e) => setNewFlight({ ...newFlight, aircraft_type: e.target.value })}
                  required
                  placeholder="e.g., Boeing 737, Airbus A320"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Departure Time
                  </label>
                  <input
                    type="datetime-local"
                    value={newFlight.departure_time}
                    onChange={(e) => setNewFlight({ ...newFlight, departure_time: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Arrival Time
                  </label>
                  <input
                    type="datetime-local"
                    value={newFlight.arrival_time}
                    onChange={(e) => setNewFlight({ ...newFlight, arrival_time: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  Add Flight
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
