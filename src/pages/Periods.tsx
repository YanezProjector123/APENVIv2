import { useEffect, useState, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Period } from '../types'

const PERIOD_TYPES = ['Period 1', 'Period 2', 'Period 3', 'Period 4', 'Period 5', 'Period 6', 'Period 7', 'Period 8']

export default function Periods() {
  const [periods, setPeriods] = useState<Period[]>([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [newName, setNewName] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function fetchPeriods() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data, error: err } = await supabase
      .from('periods')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    if (err) {
      setError(err.message)
      setPeriods([])
      return
    }
    setPeriods(data ?? [])
  }

  useEffect(() => {
    fetchPeriods().finally(() => setLoading(false))
  }, [])

  async function addPeriod() {
    if (!newName.trim()) return
    setSaving(true)
    setError(null)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setError('Not signed in')
      setSaving(false)
      return
    }
    const { data, error: err } = await supabase
      .from('periods')
      .insert({ user_id: user.id, name: newName.trim() })
      .select()
      .single()
    if (err) {
      setError(err.message)
      setSaving(false)
      return
    }
    setPeriods((p) => [data, ...p])
    setNewName('')
    setShowAdd(false)
    setSaving(false)
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 pb-safe-bottom">
      <header className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-200 pt-safe-top">
        <div className="flex items-center justify-between px-4 py-3">
          <Link to="/" className="text-primary-600 text-sm font-medium">← Dashboard</Link>
          <h1 className="text-lg font-semibold text-slate-800">Periods</h1>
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
            + Add a period
          </button>
        ) : (
          <div className="mb-6 p-4 rounded-xl bg-white border border-slate-200">
            <p className="text-sm font-medium text-slate-700 mb-2">New period name</p>
            <input
              type="text"
              value={newName}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setNewName(e.target.value)}
              placeholder="e.g. Period 1"
              className="w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 mb-2"
            />
            <p className="text-xs text-slate-500 mb-2">Quick add:</p>
            <div className="flex flex-wrap gap-2 mb-3">
              {PERIOD_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setNewName(t)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-sm hover:bg-slate-100"
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={addPeriod}
                disabled={saving || !newName.trim()}
                className="flex-1 py-2 rounded-lg bg-primary-600 text-white font-medium disabled:opacity-50"
              >
                {saving ? 'Adding…' : 'Add'}
              </button>
              <button
                onClick={() => { setShowAdd(false); setNewName(''); setError(null); }}
                className="flex-1 py-2 rounded-lg border border-slate-300 text-slate-700"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <p className="text-slate-500 text-center py-8">Loading periods…</p>
        ) : periods.length === 0 ? (
          <p className="text-slate-500 text-center py-8">No periods yet. Add one above.</p>
        ) : (
          <ul className="space-y-2">
            {periods.map((p) => (
              <li key={p.id}>
                <Link
                  to={`/periods/${p.id}`}
                  className="block py-4 px-4 rounded-xl bg-white border border-slate-200 hover:border-primary-300 hover:bg-primary-50/50"
                >
                  <span className="font-medium text-slate-800">{p.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}
