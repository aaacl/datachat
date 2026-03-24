// lib/supabase.ts
// Initialise le client Supabase pour utilisation côté navigateur (composants React)

import { createBrowserClient } from '@supabase/ssr'

// Cette fonction crée et retourne un client Supabase prêt à l'emploi
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,   // URL de ton projet Supabase
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! // Clé publique (sans danger côté client)
  )
}

// Exemple d'utilisation dans un composant :
// import { createClient } from '@/lib/supabase'
// const supabase = createClient()
// const { data, error } = await supabase.from('ma_table').select('*')
