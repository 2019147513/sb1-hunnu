import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, Users, Plane, Calendar } from 'lucide-react';
import CrewList from './CrewList';
import FlightList from './FlightList';
import CrewAssignments from './CrewAssignments';

export default function Dashboard() {
  const { crewMember, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'flights' | 'crew' | 'assignments'>('flights');

  const isAdmin = crewMember?.role === 'admin';

  async function handleSignOut() {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Plane className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Crew Portal</h1>
                <p className="text-xs text-gray-500">
                  {crewMember?.role.replace('_', ' ').toUpperCase()}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{crewMember?.full_name}</p>
                <p className="text-xs text-gray-500">{crewMember?.employee_id}</p>
              </div>
              <button
                onClick={handleSignOut}
                className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8">
              <button
                onClick={() => setActiveTab('flights')}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'flights'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Calendar className="w-5 h-5" />
                <span>Flight Schedule</span>
              </button>

              {isAdmin && (
                <>
                  <button
                    onClick={() => setActiveTab('crew')}
                    className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === 'crew'
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Users className="w-5 h-5" />
                    <span>Crew Management</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('assignments')}
                    className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === 'assignments'
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Plane className="w-5 h-5" />
                    <span>Assignments</span>
                  </button>
                </>
              )}
            </nav>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm">
          {activeTab === 'flights' && <FlightList isAdmin={isAdmin} />}
          {activeTab === 'crew' && isAdmin && <CrewList />}
          {activeTab === 'assignments' && isAdmin && <CrewAssignments />}
        </div>
      </div>
    </div>
  );
}
