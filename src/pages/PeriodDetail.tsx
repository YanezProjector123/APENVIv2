import { useEffect, useState, FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Period, Student } from '../types';
import { ArrowLeft, Trash2, Plus, Users, RotateCcw, Medal, Settings, X } from 'lucide-react';
import clsx from 'clsx';

export default function PeriodDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [period, setPeriod] = useState<Period | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [participationMode, setParticipationMode] = useState(false);
  const [pointsIncrement, setPointsIncrement] = useState(1);
  const [showSettings, setShowSettings] = useState(false);
  
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  useEffect(() => {
    if (id) {
      fetchData(id);
    }
    // Fetch user settings
    fetchSettings();
  }, [id]);

  const fetchSettings = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user?.user_metadata?.points_increment) {
      setPointsIncrement(Number(user.user_metadata.points_increment));
    }
  };

  const saveSettings = async (increment: number) => {
    setPointsIncrement(increment);
    const { error } = await supabase.auth.updateUser({
      data: { points_increment: increment }
    });
    if (error) console.error('Error saving settings:', error);
  };

  const fetchData = async (periodId: string) => {
    setLoading(true);
    try {
      // Fetch period details
      const { data: periodData, error: periodError } = await supabase
        .from('periods')
        .select('*')
        .eq('id', periodId)
        .single();
      
      if (periodError) throw periodError;
      setPeriod(periodData);

      // Fetch students
      const { data: studentsData, error: studentsError } = await supabase
        .from('students')
        .select('*')
        .eq('period_id', periodId)
        .order('last_name', { ascending: true });

      if (studentsError) throw studentsError;
      setStudents(studentsData || []);

    } catch (error) {
      console.error('Error fetching data:', error);
      // If period not found, redirect to dashboard
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const addStudent = async (e: FormEvent) => {
    e.preventDefault();
    if (!id || !firstName || !lastName) return;

    try {
      const { error } = await supabase
        .from('students')
        .insert([{ period_id: id, first_name: firstName, last_name: lastName }]);

      if (error) throw error;
      
      setFirstName('');
      setLastName('');
      fetchData(id); // Reload list
    } catch (error) {
      console.error('Error adding student:', error);
    }
  };

  const deleteStudent = async (studentId: string) => {
    if (!confirm('Remove this student?')) return;

    try {
      const { error } = await supabase
        .from('students')
        .delete()
        .eq('id', studentId);

      if (error) throw error;
      if (id) fetchData(id);
    } catch (error) {
      console.error('Error deleting student:', error);
    }
  };

  // Participation Logic
  const updatePoints = async (studentId: string, currentPoints: number) => {
    let newPoints = currentPoints + pointsIncrement;
    if (newPoints > 100) newPoints = 100; // Hard cap at 100
    
    // Optimistic update
    setStudents(prev => prev.map(s => s.id === studentId ? { ...s, points: newPoints } : s));

    try {
      const { error } = await supabase
        .from('students')
        .update({ points: newPoints })
        .eq('id', studentId);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating points:', error);
      // Revert on error (optional, but good practice)
      if (id) fetchData(id); 
    }
  };

  const resetAllPoints = async () => {
    if (!confirm('Are you sure you want to RESET points for ALL students in this period?')) return;

    // Optimistic
    setStudents(prev => prev.map(s => ({ ...s, points: 0 })));

    try {
      const { error } = await supabase
        .from('students')
        .update({ points: 0 })
        .eq('period_id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error resetting all points:', error);
      if (id) fetchData(id);
    }
  };

  const resetSingleStudent = async (studentId: string) => {
     // Optimistic update
    setStudents(prev => prev.map(s => s.id === studentId ? { ...s, points: 0 } : s));

    try {
      const { error } = await supabase
        .from('students')
        .update({ points: 0 })
        .eq('id', studentId);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating points:', error);
      if (id) fetchData(id); 
    }
  }

  if (loading) return <div className="p-4">Loading...</div>;
  if (!period) return <div className="p-4">Period not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-white shadow sticky top-0 z-10">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center">
            <button onClick={() => navigate('/')} className="mr-4 text-gray-600 p-2 -ml-2">
              <ArrowLeft className="h-6 w-6" />
            </button>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 truncate max-w-[150px] sm:max-w-md">
              {period.name}
            </h1>
          </div>
          
          <div className="flex gap-2">
             <button
              onClick={() => setShowSettings(true)}
              className="flex items-center justify-center rounded-full p-2 text-gray-500 hover:bg-gray-100 transition-colors"
              title="Settings"
            >
              <Settings className="h-6 w-6" />
            </button>

            <button
              onClick={() => setParticipationMode(!participationMode)}
              className={clsx(
                "flex items-center rounded-full px-4 py-2 text-sm font-semibold shadow-sm transition-colors",
                participationMode 
                  ? "bg-indigo-600 text-white hover:bg-indigo-500" 
                  : "bg-white text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
              )}
            >
              {participationMode ? (
                <>
                  <Users className="h-4 w-4 mr-2" />
                  Mode: ON
                </>
              ) : (
                <>
                  <Medal className="h-4 w-4 mr-2" />
                  Participation
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Participation Settings</h3>
              <button onClick={() => setShowSettings(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="mb-6">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Points per click
              </label>
              <div className="flex gap-2">
                {[1, 2, 5, 10].map((val) => (
                  <button
                    key={val}
                    onClick={() => saveSettings(val)}
                    className={clsx(
                      "flex-1 rounded-md py-2 text-sm font-semibold shadow-sm ring-1 ring-inset",
                      pointsIncrement === val
                        ? "bg-indigo-600 text-white ring-indigo-600"
                        : "bg-white text-gray-900 ring-gray-300 hover:bg-gray-50"
                    )}
                  >
                    +{val}
                  </button>
                ))}
              </div>
              <div className="mt-3">
                 <p className="text-xs text-gray-500">Custom amount:</p>
                 <input 
                    type="number" 
                    min="1" 
                    max="100" 
                    value={pointsIncrement}
                    onChange={(e) => saveSettings(Math.max(1, parseInt(e.target.value) || 1))}
                    className="mt-1 block w-full rounded-md border-gray-300 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 px-3"
                 />
              </div>
            </div>

            <button
              onClick={() => setShowSettings(false)}
              className="w-full rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
            >
              Done
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-7xl p-4 sm:px-6 lg:px-8">
        
        {participationMode ? (
          /* PARTICIPATION MODE VIEW */
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                <p className="text-sm text-indigo-700 font-medium">
                    Giving <span className="font-bold">+{pointsIncrement}</span> points per click
                </p>
                <button
                    onClick={resetAllPoints}
                    className="flex items-center text-sm text-red-600 hover:text-red-700 font-medium bg-white px-3 py-1.5 rounded-md shadow-sm ring-1 ring-inset ring-red-200"
                >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Reset All
                </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {students.map((student) => {
                const isMax = student.points >= 100;
                return (
                  <div key={student.id} className={clsx(
                    "relative overflow-hidden rounded-lg bg-white shadow transition-all border-2",
                    isMax ? "border-yellow-400" : "border-transparent"
                  )}>
                    {/* Progress Bar Background */}
                    <div 
                      className="absolute bottom-0 left-0 h-1 bg-indigo-600 transition-all duration-300" 
                      style={{ width: `${student.points}%` }}
                    />
                    
                    <div className="p-5 flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-gray-900 truncate">
                          {student.first_name} {student.last_name}
                        </h3>
                        <div className="mt-1 flex items-baseline">
                          <span className={clsx("text-2xl font-bold", isMax ? "text-yellow-600" : "text-indigo-600")}>
                            {student.points}
                          </span>
                          <span className="text-sm text-gray-500 ml-1">/ 100</span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                         {/* Give Point Button */}
                        <button
                          onClick={() => updatePoints(student.id, student.points)}
                          disabled={isMax}
                          className={clsx(
                            "flex h-12 w-12 items-center justify-center rounded-full shadow-sm transition-all active:scale-95",
                            isMax 
                              ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                              : "bg-indigo-600 text-white hover:bg-indigo-500 hover:shadow-md"
                          )}
                        >
                          <Plus className="h-6 w-6" />
                        </button>
                        
                        {/* Reset Single Student */}
                         {student.points > 0 && (
                            <button 
                                onClick={() => {
                                    if(confirm(`Reset points for ${student.first_name}?`)) {
                                        resetSingleStudent(student.id);
                                    }
                                }}
                                className="self-center text-gray-300 hover:text-red-400 p-1"
                                title="Reset student"
                            >
                                <RotateCcw className="h-4 w-4" />
                            </button>
                         )}
                      </div>
                    </div>
                  </div>
                );
              })}
              {students.length === 0 && (
                <div className="col-span-full text-center py-12 text-gray-500">
                  No students in this class yet. Switch mode to add some!
                </div>
              )}
            </div>
          </div>
        ) : (
          /* EDIT MODE VIEW (Existing) */
          <>
            {/* Add Student Form */}
            <div className="bg-white rounded-lg shadow p-4 mb-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Add Student</h2>
              <form onSubmit={addStudent} className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  placeholder="First Name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 px-3"
                  required
                />
                <input
                  type="text"
                  placeholder="Last Name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 px-3"
                  required
                />
                <button
                  type="submit"
                  className="inline-flex justify-center items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  <Plus className="h-5 w-5 mr-1" /> Add
                </button>
              </form>
            </div>

            {/* Student List */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <ul role="list" className="divide-y divide-gray-100">
                {students.length === 0 ? (
                    <li className="p-4 text-center text-gray-500">No students added yet.</li>
                ) : (
                    students.map((student) => (
                    <li key={student.id} className="flex justify-between gap-x-6 py-4 px-4 hover:bg-gray-50">
                        <div className="flex min-w-0 gap-x-4">
                        <div className="min-w-0 flex-auto">
                            <p className="text-base font-semibold leading-6 text-gray-900">
                            {student.first_name} {student.last_name}
                            </p>
                        </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-x-4">
                        <button 
                            onClick={() => deleteStudent(student.id)}
                            className="text-gray-400 hover:text-red-500"
                        >
                            <Trash2 className="h-5 w-5" />
                        </button>
                        </div>
                    </li>
                    ))
                )}
              </ul>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
