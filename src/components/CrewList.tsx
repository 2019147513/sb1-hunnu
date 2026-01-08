import { useEffect, useState } from 'react';
import { supabase, CrewMember } from '../lib/supabase';
import { UserCircle, Phone, Mail, Badge } from 'lucide-react';

export default function CrewList() {
  const [crew, setCrew] = useState<CrewMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCrew();
  }, []);

  async function loadCrew() {
    setLoading(true);
    const { data, error } = await supabase
      .from('crew_members')
      .select('*')
      .order('full_name');

    if (!error && data) {
      setCrew(data);
    }
    setLoading(false);
  }

  function getRoleColor(role: string) {
    switch (role) {
      case 'pilot':
        return 'bg-blue-100 text-blue-800';
      case 'copilot':
        return 'bg-cyan-100 text-cyan-800';
      case 'flight_attendant':
        return 'bg-green-100 text-green-800';
      case 'admin':
        return 'bg-amber-100 text-amber-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  function getRoleLabel(role: string) {
    return role.replace('_', ' ').split(' ').map(word =>
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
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
        <h2 className="text-2xl font-bold text-gray-900">Crew Members</h2>
        <p className="text-gray-600 mt-1">Manage your airline crew roster</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {crew.map((member) => (
          <div
            key={member.id}
            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="bg-gray-100 p-2 rounded-full">
                  <UserCircle className="w-6 h-6 text-gray-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{member.full_name}</h3>
                  <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${getRoleColor(member.role)}`}>
                    {getRoleLabel(member.role)}
                  </span>
                </div>
              </div>
              <div className={`w-2 h-2 rounded-full ${member.is_active ? 'bg-green-500' : 'bg-gray-400'}`}></div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center text-gray-600">
                <Badge className="w-4 h-4 mr-2" />
                <span>{member.employee_id}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Mail className="w-4 h-4 mr-2" />
                <span className="truncate">{member.email}</span>
              </div>
              {member.phone && (
                <div className="flex items-center text-gray-600">
                  <Phone className="w-4 h-4 mr-2" />
                  <span>{member.phone}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {crew.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No crew members found
        </div>
      )}
    </div>
  );
}
