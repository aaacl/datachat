// middleware.ts (à la racine du projet)
// Protège les routes /dashboard/* : redirige vers /login si l'utilisateur n'est pas connecté

import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // On crée une réponse vide qu'on va enrichir avec les cookies Supabase
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          // On met à jour les cookies dans la requête ET dans la réponse
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Vérifie si l'utilisateur est connecté (ne pas utiliser getSession — moins sécurisé)
  const { data: { user } } = await supabase.auth.getUser()

  // Si pas connecté et qu'il essaie d'accéder au dashboard → redirection login
  if (!user && request.nextUrl.pathname.startsWith('/dashboard')) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/login'
    return NextResponse.redirect(loginUrl)
  }

  // Si déjà connecté et qu'il va sur /login ou /signup → redirection dashboard
  if (user && (
    request.nextUrl.pathname === '/login' ||
    request.nextUrl.pathname === '/signup'
  )) {
    const dashboardUrl = request.nextUrl.clone()
    dashboardUrl.pathname = '/dashboard'
    return NextResponse.redirect(dashboardUrl)
  }

  return supabaseResponse
}

// Le middleware s'exécute sur ces routes uniquement
export const config = {
  matcher: ['/dashboard/:path*', '/login', '/signup'],
}
