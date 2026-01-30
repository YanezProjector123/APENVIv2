import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Period, Student } from '../types'

export default function PeriodDetail() {
  const { periodId } = useParams<{ periodId: string }>()
  const [period, setPeriod] = useState<Period | null>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function fetchPeriod() {
    if (!periodId) return
    const { data, error: err } = await supabase
      .from('periods')
      .select('*')
      .eq('id', periodId)
      .single()
    if (err) {
      setError(err.message)
      setPeriod(null)
      return
    }
    setPeriod(data)
  }

  async function fetchStudents() {
    if (!periodId) return
    const { data, error: err } = await supabase
      .from('students')
      .select('*')
      .eq('period_id', periodId)
      .order('last_name')
      .order('first_name')
    if (err) {
      setError(err.message)
      setStudents([])
      return
    }
    setStudents(data ?? [])
  }

  useEffect(() => {
    if (!periodId) return
    Promise.all([fetchPeriod(), fetchStudents()]).finally(() => setLoading(false))
  }, [periodId])

  async function addStudent() {
    if (!periodId || !firstName.trim() || !lastName.trim()) return
    setSaving(true)
    setError(null)
    const { error: err } = await supabase.from('students').insert({
      period_id: periodId,
      first_name: firstName.trim(),
      last_name: lastName.trim(),
    })
    if (err) {
      setError(err.message)
      setSaving(false)
      return
    }
    setFirstName('')
    setLastName('')
    setShowAdd(false)
    await fetchStudents()
    setSaving(false)
  }

  async function removeStudent(id: string) {
    const { error: err } = await supabase.from('students').delete().eq('id', id)
    if (err) setError(err.message)
    else await fetchStudents()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-500">Loading…</p>
      </div>
    )
  }

  if (!period) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <p className="text-red-600 mb-4">{error ?? 'Period not found.'}</p>
        <Link to="/periods" className="text-primary-600 font-medium">← Back to periods</Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 pb-safe-bottom">
      <header className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-200 pt-safe-top">
        <div className="flex items-center justify-between px-4 py-3">
          <Link to="/periods" className="text-primary-600 text-sm font-medium">← Periods</Link>
          <h1 className="text-lg font-semibold text-slate-800 truncate max-w-[50%]">{period.name}</h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="flex-1 px-4 py-4">
        {error && (
          <p className="mb-4 text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
        )}

        {!showAdd ? (
          <button
            onClick={() => setShowAdd(true)}
            className="w-full py-3 px-4 rounded-xl bg-primary-600 text-white font-medium mb-6 hover:bg-primary-700"
          >
            + Add student
          </button>
        ) : (
          <div className="mb-6 p-4 rounded-xl bg-white border border-slate-200">
            <p className="text-sm font-medium text-slate-700 mb-2">New student</p>
            <div className="space-y-3">
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First name"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400"
              />
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Last name"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400"
              />
            </div>
            <div className="flex gap-2 mt-3">
              <button
                onClick={addStudent}
                disabled={saving || !firstName.trim() || !lastName.trim()}
                className="flex-1 py-2 rounded-lg bg-primary-600 text-white font-medium disabled:opacity-50"
              >
                {saving ? 'Adding…' : 'Add'}
              </button>
              <button
                onClick={() => { setShowAdd(false); setFirstName(''); setLastName(''); setError(null); }}
                className="flex-1 py-2 rounded-lg border border-slate-300 text-slate-700"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {students.length === 0 ? (
          <p className="text-slate-500 text-center py-8">No students in this period yet.</p>
        ) : (
          <ul className="space-y-2">
            {students.map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between py-3 px-4 rounded-xl bg-white border border-slate-200"
              >
                <span className="font-medium text-slate-800">
                  {s.first_name} {s.last_name}
                </span>
                <button
                  onClick={() => removeStudent(s.id)}
                  className="text-sm text-red-600 hover:text-red-700"
                  aria-label={`Remove ${s.first_name} ${s.last_name}`}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}
