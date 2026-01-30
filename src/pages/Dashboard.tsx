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
        <p className="text-slate-600 mb-6">Welcome back. Manage your periods and students from here.</p>

        <Link
          to="/participation"
          className="block w-full py-4 px-4 rounded-xl bg-primary-600 text-white font-medium text-center hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 mb-4"
        >
          PARTICIPATION GIVER
        </Link>

        <Link
          to="/periods"
          className="block w-full py-4 px-4 rounded-xl border-2 border-primary-600 text-primary-700 font-medium text-center hover:bg-primary-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
        >
          View & add periods
        </Link>
      </main>
    </div>
  )
}
