import { useEffect, useState, FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Period, Student } from '../types';
import { ArrowLeft, Trash2, Plus } from 'lucide-react';

export default function PeriodDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [period, setPeriod] = useState<Period | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  useEffect(() => {
    if (id) {
      fetchData(id);
    }
  }, [id]);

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

  if (loading) return <div className="p-4">Loading...</div>;
  if (!period) return <div className="p-4">Period not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-white shadow sticky top-0 z-10">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 flex items-center">
          <button onClick={() => navigate('/')} className="mr-4 text-gray-600 p-2 -ml-2">
            <ArrowLeft className="h-6 w-6" />
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 truncate">
            {period.name}
          </h1>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-4 sm:px-6 lg:px-8">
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
      </main>
    </div>
  );
}
