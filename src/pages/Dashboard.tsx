import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Dashboard() {
  const navigate = useNavigate()

  async function handleSignOut() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 pb-safe-bottom">
      <header className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-200 pt-safe-top">
        <div className="flex items-center justify-between px-4 py-3">
          <h1 className="text-lg font-semibold text-slate-800">AP Environmental Participation</h1>
          <button
            onClick={handleSignOut}
            className="text-sm text-slate-600 hover:text-slate-900"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 py-6">
        <p className="text-slate-600 mb-4">Welcome back. Manage your periods and students from here.</p>

        {/* 1. View & add periods — first */}
        <section className="mb-6" aria-label="Manage periods">
          <h2 className="text-sm font-bold text-slate-800 mb-2 uppercase tracking-wide">
            Manage classes
          </h2>
          <Link
            to="/periods"
            className="block w-full py-4 px-4 rounded-xl border-2 border-slate-300 text-slate-700 font-medium text-center hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
          >
            View & add periods
          </Link>
        </section>

        {/* 2. Participation Giver — under View & add periods, opens period picker then give points */}
        <section aria-label="Give participation points">
          <h2 className="text-sm font-bold text-slate-800 mb-2 uppercase tracking-wide">
            Give participation points
          </h2>
          <Link
            to="/participation"
            className="block w-full py-5 px-4 rounded-2xl text-white text-lg font-bold text-center hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 shadow-lg border-2 border-emerald-700"
            style={{ backgroundColor: '#059669' }}
          >
            PARTICIPATION GIVER
          </Link>
          <p className="text-xs text-slate-500 mt-2">Opens a page where you choose a period, then give points to students.</p>
        </section>
      </main>
    </div>
  )
}
