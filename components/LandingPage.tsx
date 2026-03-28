'use client'

/**
 * Landing marketing DataChat : sections animées au scroll (IntersectionObserver), sans lib externe.
 */

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Bricolage_Grotesque } from 'next/font/google'

const heading = Bricolage_Grotesque({ subsets: ['latin'], weight: ['600', '700'] })

function FadeInSection({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true)
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'} ${className}`}
    >
      {children}
    </div>
  )
}

function HeroMockup() {
  const bars = [
    { h: 'h-[42px]', label: 'Jan' },
    { h: 'h-[68px]', label: 'Fév' },
    { h: 'h-[35px]', label: 'Mar' },
    { h: 'h-[88px]', label: 'Avr' },
    { h: 'h-[52px]', label: 'Mai' },
    { h: 'h-[76px]', label: 'Juin' },
  ]
  return (
    <div className="relative mx-auto w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-4 shadow-xl shadow-gray-200/50 ring-1 ring-gray-100 sm:p-6">
      <div className="mb-3 flex items-center gap-2 border-b border-gray-100 pb-3">
        <div className="h-2.5 w-2.5 rounded-full bg-red-400" />
        <div className="h-2.5 w-2.5 rounded-full bg-amber-400" />
        <div className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        <span className="ml-2 text-xs text-gray-400">DataChat</span>
      </div>
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-[#2563EB] px-4 py-2.5 text-sm text-white shadow-sm">
          Quel est mon meilleur mois ?
        </div>
      </div>
      <div className="mt-4 flex justify-start">
        <div className="max-w-[95%] rounded-2xl rounded-bl-md bg-[#F3F4F6] px-4 py-3 text-sm text-gray-800 shadow-sm">
          <p className="mb-3 font-medium text-gray-900">Voici le CA par mois (k€) :</p>
          <div className="flex h-36 items-end justify-between gap-1.5 rounded-lg bg-white/80 px-2 pb-1 pt-2">
            {bars.map((b) => (
              <div key={b.label} className="flex flex-1 flex-col items-center gap-1">
                <div className={`w-full max-w-[2.25rem] rounded-t bg-[#2563EB] ${b.h}`} />
                <span className="text-[10px] text-gray-500">{b.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-gray-600">Avril est le mois le plus fort sur la période.</p>
        </div>
      </div>
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden bg-white px-4 pb-20 pt-12 sm:px-6 sm:pb-28 sm:pt-16 lg:px-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(37,99,235,0.12),transparent)]" />
        <div className="relative mx-auto max-w-6xl">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <FadeInSection>
              <h1
                className={`${heading.className} text-4xl font-bold leading-[1.1] tracking-tight text-[#111827] sm:text-5xl lg:text-[3.25rem]`}
              >
                Posez une question à vos données.
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-gray-600 sm:text-xl">
                Importez un fichier CSV ou Excel. Posez une question en français. Obtenez un graphique
                en 10 secondes. Sans SQL, sans formule, sans prise de tête.
              </p>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/demo"
                  className="inline-flex items-center justify-center rounded-xl bg-[#2563EB] px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:bg-blue-700"
                >
                  Essayer la démo →
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center rounded-xl border-2 border-gray-200 bg-white px-6 py-3.5 text-base font-semibold text-[#111827] transition hover:border-gray-300 hover:bg-gray-50"
                >
                  Créer un compte
                </Link>
              </div>
            </FadeInSection>
            <FadeInSection className="lg:justify-self-end">
              <HeroMockup />
            </FadeInSection>
          </div>
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="bg-[#F9FAFB] px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <FadeInSection>
            <h2
              className={`${heading.className} text-center text-3xl font-bold text-[#111827] sm:text-4xl`}
            >
              Simple comme une conversation
            </h2>
          </FadeInSection>
          <div className="mt-14 grid gap-10 sm:grid-cols-3 sm:gap-8">
            <FadeInSection className="rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-3xl">
                📤
              </div>
              <h3 className={`${heading.className} text-lg font-bold text-[#111827]`}>
                Importez vos données
              </h3>
              <p className="mt-3 text-gray-600">Glissez un CSV ou Excel. C&apos;est tout.</p>
            </FadeInSection>
            <FadeInSection className="rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-3xl">
                💬
              </div>
              <h3 className={`${heading.className} text-lg font-bold text-[#111827]`}>
                Posez votre question
              </h3>
              <p className="mt-3 text-gray-600">
                En français, comme vous parleriez à un collègue.
              </p>
            </FadeInSection>
            <FadeInSection className="rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-3xl">
                📊
              </div>
              <h3 className={`${heading.className} text-lg font-bold text-[#111827]`}>
                Obtenez la réponse
              </h3>
              <p className="mt-3 text-gray-600">
                Texte clair + graphique automatique en 10 secondes.
              </p>
            </FadeInSection>
          </div>
        </div>
      </section>

      {/* Exemples */}
      <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <FadeInSection>
            <h2
              className={`${heading.className} text-center text-3xl font-bold text-[#111827] sm:text-4xl`}
            >
              Demandez n&apos;importe quoi à vos données
            </h2>
          </FadeInSection>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { q: 'Quel est mon produit le plus vendu ?', tag: 'bar', label: 'Barres' },
              { q: "Montre-moi l'évolution de mon CA par mois", tag: 'line', label: 'Courbe' },
              { q: 'Quelle ville génère le plus de revenus ?', tag: 'pie', label: 'Secteurs' },
              { q: 'Compare mes ventes Q1 vs Q2', tag: 'bar', label: 'Barres' },
              { q: 'Quel est mon panier moyen ?', tag: 'bar', label: 'Barres' },
              { q: 'Quelle est ma tendance de croissance ?', tag: 'area', label: 'Aires' },
            ].map((item) => (
              <FadeInSection
                key={item.q}
                className="flex flex-col rounded-xl border border-gray-100 bg-[#F9FAFB] p-5 shadow-sm transition hover:border-blue-100 hover:shadow-md"
              >
                <span className="mb-2 inline-flex w-fit rounded-md bg-white px-2 py-0.5 text-xs font-medium text-[#2563EB] ring-1 ring-blue-100">
                  {item.label} · {item.tag}
                </span>
                <p className="text-sm font-medium leading-snug text-[#111827]">{item.q}</p>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* Pour qui */}
      <section className="bg-[#F9FAFB] px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <FadeInSection>
            <h2
              className={`${heading.className} text-center text-3xl font-bold text-[#111827] sm:text-4xl`}
            >
              Pensé pour ceux qui n&apos;ont pas le temps d&apos;ouvrir Excel
            </h2>
          </FadeInSection>
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            <FadeInSection className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
              <h3 className={`${heading.className} text-xl font-bold text-[#111827]`}>E-commerce</h3>
              <p className="mt-4 text-gray-600">
                Comprenez vos ventes, vos produits stars, et vos tendances sans toucher à un tableau
                croisé dynamique.
              </p>
            </FadeInSection>
            <FadeInSection className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
              <h3 className={`${heading.className} text-xl font-bold text-[#111827]`}>Agences</h3>
              <p className="mt-4 text-gray-600">
                Générez des insights pour vos clients en 10 secondes au lieu de 2 heures.
              </p>
            </FadeInSection>
            <FadeInSection className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
              <h3 className={`${heading.className} text-xl font-bold text-[#111827]`}>
                Indépendants
              </h3>
              <p className="mt-4 text-gray-600">
                Vos données méritent mieux qu&apos;un fichier Excel que vous n&apos;ouvrez jamais.
              </p>
            </FadeInSection>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <FadeInSection>
            <h2
              className={`${heading.className} text-center text-3xl font-bold text-[#111827] sm:text-4xl`}
            >
              Tarifs simples
            </h2>
          </FadeInSection>
          <div className="mt-14 grid gap-8 md:grid-cols-2">
            <FadeInSection className="rounded-2xl border border-gray-200 bg-[#F9FAFB] p-8 shadow-sm">
              <h3 className={`${heading.className} text-xl font-bold text-[#111827]`}>Gratuit</h3>
              <p className="mt-4 text-gray-600">
                1 dataset, 20 questions/mois, tous les types de graphiques.
              </p>
              <Link
                href="/signup"
                className="mt-8 inline-flex w-full items-center justify-center rounded-xl border-2 border-[#2563EB] bg-white py-3 text-center font-semibold text-[#2563EB] transition hover:bg-blue-50"
              >
                Commencer gratuitement →
              </Link>
            </FadeInSection>
            <FadeInSection className="relative rounded-2xl border-2 border-[#2563EB] bg-white p-8 shadow-lg shadow-blue-500/10">
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#2563EB] px-3 py-1 text-xs font-semibold text-white">
                Populaire
              </span>
              <h3 className={`${heading.className} mt-2 text-xl font-bold text-[#111827]`}>
                Pro — 29€/mois
              </h3>
              <p className="mt-4 text-gray-600">
                Datasets illimités, questions illimitées, connecteurs Stripe/Sheets (bientôt), export
                PDF (bientôt).
              </p>
              <Link
                href="/signup"
                className="mt-8 inline-flex w-full items-center justify-center rounded-xl bg-[#2563EB] py-3 text-center font-semibold text-white transition hover:bg-blue-700"
              >
                Essai gratuit 14 jours →
              </Link>
            </FadeInSection>
          </div>
          <FadeInSection>
            <p className="mt-10 text-center text-sm text-gray-500">
              Pas de carte bancaire requise. Annulez quand vous voulez.
            </p>
          </FadeInSection>
        </div>
      </section>

      {/* CTA final */}
      <section className="bg-[#2563EB] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <FadeInSection>
            <h2 className={`${heading.className} text-3xl font-bold text-white sm:text-4xl`}>
              Prêt à parler à vos données ?
            </h2>
            <Link
              href="/demo"
              className="mt-8 inline-flex items-center justify-center rounded-xl bg-white px-8 py-3.5 text-base font-semibold text-[#2563EB] shadow-lg transition hover:bg-gray-100"
            >
              Essayer la démo gratuitement →
            </Link>
          </FadeInSection>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-white px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-center text-sm text-gray-500 sm:flex-row sm:text-left">
          <p>
            DataChat — Créé par <span className="font-medium text-gray-700">Acil Boujaddi</span> · ISEP
            Paris · 2025
          </p>
          <nav className="flex flex-wrap items-center justify-center gap-6">
            <Link href="/demo" className="text-gray-600 transition hover:text-[#2563EB]">
              Démo
            </Link>
            <Link href="/login" className="text-gray-600 transition hover:text-[#2563EB]">
              Connexion
            </Link>
            <a href="#" className="text-gray-600 transition hover:text-[#2563EB]">
              GitHub
            </a>
          </nav>
        </div>
      </footer>
    </div>
  )
}
