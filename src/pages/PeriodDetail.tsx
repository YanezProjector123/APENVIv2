import { useEffect, useState, useRef, type ChangeEvent, type KeyboardEvent } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Period, Student } from '../types'

function parseFullName(full: string): { first: string; last: string } {
  const t = full.trim()
  const i = t.indexOf(' ')
  if (i === -1) return { first: t, last: '' }
  return { first: t.slice(0, i).trim(), last: t.slice(i + 1).trim() }
}

export default function PeriodDetail() {
  const { periodId } = useParams<{ periodId: string }>()
  const [period, setPeriod] = useState<Period | null>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [studentName, setStudentName] = useState('')
  const [bulkNames, setBulkNames] = useState('')
  const [showBulk, setShowBulk] = useState(false)
  const [saving, setSaving] = useState(false)
  const [addedFlash, setAddedFlash] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const nameInputRef = useRef<HTMLInputElement>(null)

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
    const trimmed = studentName.trim()
    if (!periodId || !trimmed) return
    const { first, last } = parseFullName(trimmed)
    if (!first) return
    setSaving(true)
    setError(null)
    const { error: err } = await supabase.from('students').insert({
      period_id: periodId,
      first_name: first,
      last_name: last,
    })
    if (err) {
      setError(err.message)
      setSaving(false)
      return
    }
    setStudentName('')
    setAddedFlash(true)
    setTimeout(() => setAddedFlash(false), 1200)
    await fetchStudents()
    setSaving(false)
    nameInputRef.current?.focus()
  }

  async function addBulk() {
    const lines = bulkNames
      .split(/\n/)
      .map((s) => s.trim())
      .filter(Boolean)
    if (!periodId || lines.length === 0) return
    setSaving(true)
    setError(null)
    const rows = lines.map((line) => {
      const { first, last } = parseFullName(line)
      return { period_id: periodId, first_name: first || line, last_name: last }
    })
    const { error: err } = await supabase.from('students').insert(rows)
    if (err) {
      setError(err.message)
      setSaving(false)
      return
    }
    setBulkNames('')
    setShowBulk(false)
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

        {/* Always-visible add form — one field, add another right after */}
        <div className="mb-6 p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <label htmlFor="student-name" className="block text-sm font-medium text-slate-700 mb-2">
            Add student
          </label>
          <div className="flex gap-2">
            <input
              id="student-name"
              ref={nameInputRef}
              type="text"
              value={studentName}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setStudentName(e.target.value)}
              onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addStudent()
                }
              }}
              placeholder="e.g. Maria Garcia or John Smith"
              autoComplete="off"
              className="flex-1 min-h-[48px] px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder-slate-400 text-base focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <button
              type="button"
              onClick={addStudent}
              disabled={saving || !studentName.trim()}
              className="min-h-[48px] min-w-[56px] px-4 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center"
              aria-label="Add student"
            >
              {saving ? '…' : addedFlash ? '✓' : 'Add'}
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Type first and last name, then tap Add or press Enter. Form stays open to add more.
          </p>

          {/* Bulk add toggle */}
          <button
            type="button"
            onClick={() => { setShowBulk((b) => !b); setError(null); }}
            className="mt-3 text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            {showBulk ? '− Single name' : '+ Add multiple (paste list)'}
          </button>
          {showBulk && (
            <div className="mt-3 pt-3 border-t border-slate-200">
              <label htmlFor="bulk-names" className="block text-sm font-medium text-slate-700 mb-2">
                Paste names, one per line (First Last)
              </label>
              <textarea
                id="bulk-names"
                value={bulkNames}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setBulkNames(e.target.value)}
                placeholder={'Maria Garcia\nJohn Smith\nAlex Chen'}
                rows={4}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder-slate-400 text-base focus:outline-none focus:ring-2 focus:ring-primary-500 resize-y"
              />
              <button
                type="button"
                onClick={addBulk}
                disabled={saving || !bulkNames.trim()}
                className="mt-2 w-full min-h-[48px] rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-700 disabled:opacity-50"
              >
                {saving ? 'Adding…' : `Add ${bulkNames.trim().split(/\n/).filter(Boolean).length} students`}
              </button>
            </div>
          )}
        </div>

        {students.length === 0 ? (
          <p className="text-slate-500 text-center py-8">No students in this period yet.</p>
        ) : (
          <ul className="space-y-2">
            {students.map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between gap-3 py-3 px-4 rounded-xl bg-white border border-slate-200 min-h-[52px]"
              >
                <span className="font-medium text-slate-800 flex-1">
                  {s.first_name} {s.last_name}
                </span>
                <button
                  onClick={() => removeStudent(s.id)}
                  className="min-h-[44px] min-w-[44px] px-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 active:bg-red-100 touch-manipulation"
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
