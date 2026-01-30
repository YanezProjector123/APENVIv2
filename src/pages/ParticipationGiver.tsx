import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Period, Student } from '../types'

const MAX_POINTS = 100

export default function ParticipationGiver() {
  const [periods, setPeriods] = useState<Period[]>([])
  const [selectedPeriodId, setSelectedPeriodId] = useState<string | null>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [givingId, setGivingId] = useState<string | null>(null)
  const [successPopup, setSuccessPopup] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadPeriods()
  }, [])

  useEffect(() => {
    if (selectedPeriodId) loadStudents(selectedPeriodId)
    else setStudents([])
  }, [selectedPeriodId])

  async function loadPeriods() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data, error: err } = await supabase
      .from('periods')
      .select('*')
      .eq('user_id', user.id)
      .order('name')
    if (err) {
      setError(err.message)
      setPeriods([])
    } else {
      setPeriods((data as Period[] | null) ?? [])
      if ((data?.length ?? 0) > 0 && !selectedPeriodId) setSelectedPeriodId(data![0].id)
    }
    setLoading(false)
  }

  async function loadStudents(periodId: string) {
    setLoading(true)
    const { data, error: err } = await supabase
      .from('students')
      .select('*')
      .eq('period_id', periodId)
      .order('last_name')
      .order('first_name')
    if (err) {
      setError(err.message)
      setStudents([])
    } else {
      const studentsData = (data as Student[] | null) ?? []
      setStudents(studentsData.map((s) => ({ ...s, participation_points: s.participation_points ?? 0 })))
    }
    setLoading(false)
  }

  async function giveParticipation(student: Student) {
    if (student.participation_points >= MAX_POINTS) return
    setGivingId(student.id)
    setError(null)
    const newPoints = Math.min(student.participation_points + 1, MAX_POINTS)
    const { error: err } = await supabase
      .from('students')
      .update({ participation_points: newPoints })
      .eq('id', student.id)
    if (err) {
      setError(err.message)
      setGivingId(null)
      return
    }
    setStudents((prev) =>
      prev.map((s) => (s.id === student.id ? { ...s, participation_points: newPoints } : s))
    )
    setGivingId(null)
    setSuccessPopup(true)
    setTimeout(() => setSuccessPopup(false), 2000)
  }

  const selectedPeriod = periods.find((p) => p.id === selectedPeriodId)

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 pb-safe-bottom">
      <header className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-200 pt-safe-top">
        <div className="flex items-center justify-between px-4 py-3">
          <Link to="/" className="text-primary-600 text-sm font-medium">← Dashboard</Link>
          <h1 className="text-lg font-semibold text-slate-800">Participation Giver</h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="flex-1 px-4 py-4">
        {error && (
          <p className="mb-4 text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
        )}

        <p className="text-slate-600 mb-4">
          Choose the period you want to get from, then give participation points to students
          (max {MAX_POINTS} per student).
        </p>

        <label htmlFor="period-select" className="block text-sm font-medium text-slate-700 mb-2">
          Period
        </label>
        <select
          id="period-select"
          value={selectedPeriodId ?? ''}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedPeriodId(e.target.value || null)}
          className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 mb-6"
        >
          <option value="">Select period…</option>
          {periods.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>

        {loading && !selectedPeriodId ? (
          <p className="text-slate-500 text-center py-8">Loading…</p>
        ) : !selectedPeriodId ? (
          <p className="text-slate-500 text-center py-8">Select a period above.</p>
        ) : loading ? (
          <p className="text-slate-500 text-center py-8">Loading students…</p>
        ) : students.length === 0 ? (
          <p className="text-slate-500 text-center py-8">
            No students in {selectedPeriod?.name ?? 'this period'} yet. Add them from the period page.
          </p>
        ) : (
          <ul className="space-y-2">
            {students.map((s) => (
              <li
                key={s.id}
                className="flex flex-wrap items-center gap-2 py-3 px-4 rounded-xl bg-white border border-slate-200 min-h-[56px]"
              >
                <span className="font-medium text-slate-800 flex-1 min-w-[120px]">
                  {s.first_name} {s.last_name}
                </span>
                <span className="text-sm text-slate-500 tabular-nums">
                  {s.participation_points}/{MAX_POINTS} pts
                </span>
                <button
                  type="button"
                  onClick={() => giveParticipation(s)}
                  disabled={s.participation_points >= MAX_POINTS || givingId === s.id}
                  className="min-h-[44px] px-4 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-700 disabled:opacity-50 disabled:pointer-events-none touch-manipulation"
                >
                  {givingId === s.id ? '…' : 'Give participation'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>

      {/* 2-second success popup */}
      {successPopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          aria-live="polite"
        >
          <div className="bg-white rounded-2xl shadow-xl px-8 py-6 text-center max-w-[280px]">
            <p className="text-xl font-semibold text-primary-700">Successful</p>
            <p className="text-slate-600 mt-1">Participation added.</p>
          </div>
        </div>
      )}
    </div>
  )
}
