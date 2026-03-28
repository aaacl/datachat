// components/Navbar.tsx
// Barre de navigation principale — Server Component (lit la session côté serveur)

import Link from 'next/link'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import LogoutButton from './LogoutButton'

export default async function Navbar() {
  // Récupère la session utilisateur côté serveur
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
            <svg
              className="h-5 w-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
              />
            </svg>
          </div>
          <span className="text-xl font-bold text-gray-900">
            Data<span className="text-blue-600">Chat</span>
          </span>
        </Link>

        {/* Navigation droite */}
        <nav className="flex items-center gap-6">
          {user ? (
            // Utilisateur connecté
            <>
              <Link
                href="/dashboard"
                className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors duration-200"
              >
                Dashboard
              </Link>
              <span className="text-sm text-gray-400 hidden sm:block">
                {user.email}
              </span>
              <LogoutButton />
            </>
          ) : (
            // Utilisateur non connecté
            <>
              <Link
                href="/demo"
                className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors duration-200"
              >
                Démo
              </Link>
              <Link
                href="/login"
                className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors duration-200"
              >
                Connexion
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors duration-200"
              >
                Commencer
              </Link>
            </>
          )}
        </nav>

      </div>
    </header>
  )
}
