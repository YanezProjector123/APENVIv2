import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Period } from '../types';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function Periods() {
  const [periods, setPeriods] = useState<Period[]>([]);
  const [loading, setLoading] = useState(true);
  const [customName, setCustomName] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchPeriods();
  }, []);

  const fetchPeriods = async () => {
    try {
      const { data, error } = await supabase
        .from('periods')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) throw error;
      setPeriods(data || []);
    } catch (error) {
      console.error('Error fetching periods:', error);
    } finally {
      setLoading(false);
    }
  };

  const addPeriod = async (name: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('periods')
        .insert([{ user_id: user.id, name }]);

      if (error) throw error;
      fetchPeriods();
      setCustomName('');
    } catch (error) {
      console.error('Error adding period:', error);
    }
  };

  const deletePeriod = async (id: string) => {
    if (!confirm('Are you sure? This will delete all students in this period.')) return;

    try {
      const { error } = await supabase
        .from('periods')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchPeriods();
    } catch (error) {
      console.error('Error deleting period:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-white shadow">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 flex items-center">
            <button onClick={() => navigate('/')} className="mr-4 text-gray-600">
                <ArrowLeft />
            </button>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Manage Periods</h1>
        </div>
      </header>
      <main>
        <div className="mx-auto max-w-7xl py-6 sm:px-6 lg:px-8 px-4">
          
          {/* Quick Add Buttons */}
          <div className="mb-8">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Add</h2>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                <button
                  key={num}
                  onClick={() => addPeriod(`Period ${num}`)}
                  className="flex items-center justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                >
                  P{num}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Add */}
          <div className="mb-8">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Add Custom Period</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g. Advisory"
                className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 px-3"
              />
              <button
                onClick={() => customName && addPeriod(customName)}
                className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="space-y-4">
             <h2 className="text-lg font-medium text-gray-900">Your Periods</h2>
            {loading ? (
              <p>Loading...</p>
            ) : periods.length === 0 ? (
              <p className="text-gray-500">No periods yet.</p>
            ) : (
              periods.map((period) => (
                <div
                  key={period.id}
                  className="flex items-center justify-between rounded-lg bg-white p-4 shadow"
                >
                  <Link to={`/periods/${period.id}`} className="font-medium text-indigo-600 hover:text-indigo-500">
                    {period.name}
                  </Link>
                  <button
                    onClick={() => deletePeriod(period.id)}
                    className="text-gray-400 hover:text-red-500"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
