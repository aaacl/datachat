'use client'
// components/LogoutButton.tsx
// Bouton de déconnexion — doit être un Client Component car il interagit avec le navigateur

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function LogoutButton() {
  const supabase = createClient()
  const router = useRouter()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh() // Force Next.js à recharger les Server Components
  }

  return (
    <button
      onClick={handleLogout}
      className="text-sm font-medium text-gray-600 hover:text-red-600 transition-colors duration-200"
    >
      Déconnexion
    </button>
  )
}
