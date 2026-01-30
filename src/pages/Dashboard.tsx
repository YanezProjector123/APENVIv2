import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Period } from '../types';
import { Link, useNavigate } from 'react-router-dom';
import { Settings, LogOut } from 'lucide-react';

export default function Dashboard() {
  const [periods, setPeriods] = useState<Period[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPeriods = async () => {
      try {
        const { data, error } = await supabase
          .from('periods')
          .select('*')
          .order('name', { ascending: true });

        if (error) throw error;
        setPeriods(data || []);
      } catch (error) {
        console.error('Error fetching periods:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPeriods();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-white shadow">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Dashboard</h1>
          <button onClick={handleLogout} className="text-gray-500 hover:text-gray-700">
            <LogOut className="h-6 w-6" />
          </button>
        </div>
      </header>
      <main>
        <div className="mx-auto max-w-7xl py-6 sm:px-6 lg:px-8 px-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {loading ? (
              <p>Loading...</p>
            ) : (
              <>
                {periods.map((period) => (
                  <Link
                    key={period.id}
                    to={`/periods/${period.id}`}
                    className="block rounded-lg bg-white p-6 shadow hover:bg-gray-50"
                  >
                    <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900">
                      {period.name}
                    </h5>
                    <p className="font-normal text-gray-700">
                      Tap to view students
                    </p>
                  </Link>
                ))}
                
                <Link
                  to="/periods"
                  className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-6 hover:border-indigo-500 hover:bg-gray-50 text-gray-500 hover:text-indigo-500"
                >
                  <Settings className="h-8 w-8 mb-2" />
                  <span className="font-medium">Manage Periods</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
