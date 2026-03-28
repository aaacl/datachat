/**
 * Jeu de données e-commerce fictif pour la démo (sans Supabase).
 * 30 lignes, patterns : best-seller, ville dominante, croissance du canal en ligne.
 */

import type { ColumnInfo } from '@/lib/types/dataset'

export const DEMO_DATASET_NAME = 'Ventes e-commerce (démo)'

export const DEMO_COLUMNS: ColumnInfo[] = [
  { name: 'date', type: 'date' },
  { name: 'produit', type: 'text' },
  { name: 'categorie', type: 'text' },
  { name: 'quantite', type: 'number' },
  { name: 'prix_unitaire', type: 'number' },
  { name: 'total', type: 'number' },
  { name: 'ville', type: 'text' },
  { name: 'canal', type: 'text' },
]

/** 30 lignes — janvier à juin 2024, 8 produits, 5 villes, 2 canaux. */
export const DEMO_DATA: Record<string, unknown>[] = [
  { date: '2024-01-05', produit: 'Ordinateur Pro', categorie: 'Électronique', quantite: 2, prix_unitaire: 899, total: 1798, ville: 'Paris', canal: 'boutique' },
  { date: '2024-01-12', produit: 'Casque audio', categorie: 'Accessoires', quantite: 5, prix_unitaire: 79, total: 395, ville: 'Lyon', canal: 'en ligne' },
  { date: '2024-01-18', produit: 'Ordinateur Pro', categorie: 'Électronique', quantite: 1, prix_unitaire: 899, total: 899, ville: 'Paris', canal: 'en ligne' },
  { date: '2024-01-22', produit: 'Souris gaming', categorie: 'Accessoires', quantite: 12, prix_unitaire: 49, total: 588, ville: 'Paris', canal: 'boutique' },
  { date: '2024-01-28', produit: 'Écran 27"', categorie: 'Électronique', quantite: 3, prix_unitaire: 329, total: 987, ville: 'Marseille', canal: 'en ligne' },
  { date: '2024-02-03', produit: 'Clavier mécanique', categorie: 'Accessoires', quantite: 8, prix_unitaire: 129, total: 1032, ville: 'Paris', canal: 'en ligne' },
  { date: '2024-02-09', produit: 'Webcam HD', categorie: 'Accessoires', quantite: 15, prix_unitaire: 89, total: 1335, ville: 'Toulouse', canal: 'en ligne' },
  { date: '2024-02-14', produit: 'Ordinateur Pro', categorie: 'Électronique', quantite: 2, prix_unitaire: 899, total: 1798, ville: 'Paris', canal: 'boutique' },
  { date: '2024-02-21', produit: 'Casque audio', categorie: 'Accessoires', quantite: 4, prix_unitaire: 79, total: 316, ville: 'Lille', canal: 'boutique' },
  { date: '2024-02-27', produit: 'SSD 1 To', categorie: 'Électronique', quantite: 20, prix_unitaire: 99, total: 1980, ville: 'Paris', canal: 'en ligne' },
  { date: '2024-03-04', produit: 'Ordinateur Pro', categorie: 'Électronique', quantite: 3, prix_unitaire: 899, total: 2697, ville: 'Lyon', canal: 'en ligne' },
  { date: '2024-03-11', produit: 'Support écran', categorie: 'Mobilier', quantite: 10, prix_unitaire: 45, total: 450, ville: 'Paris', canal: 'boutique' },
  { date: '2024-03-18', produit: 'Souris gaming', categorie: 'Accessoires', quantite: 6, prix_unitaire: 49, total: 294, ville: 'Marseille', canal: 'en ligne' },
  { date: '2024-03-25', produit: 'Écran 27"', categorie: 'Électronique', quantite: 2, prix_unitaire: 329, total: 658, ville: 'Paris', canal: 'en ligne' },
  { date: '2024-04-02', produit: 'Casque audio', categorie: 'Accessoires', quantite: 7, prix_unitaire: 79, total: 553, ville: 'Toulouse', canal: 'en ligne' },
  { date: '2024-04-08', produit: 'Ordinateur Pro', categorie: 'Électronique', quantite: 1, prix_unitaire: 899, total: 899, ville: 'Lille', canal: 'boutique' },
  { date: '2024-04-15', produit: 'Webcam HD', categorie: 'Accessoires', quantite: 11, prix_unitaire: 89, total: 979, ville: 'Paris', canal: 'en ligne' },
  { date: '2024-04-22', produit: 'SSD 1 To', categorie: 'Électronique', quantite: 14, prix_unitaire: 99, total: 1386, ville: 'Lyon', canal: 'en ligne' },
  { date: '2024-04-29', produit: 'Clavier mécanique', categorie: 'Accessoires', quantite: 9, prix_unitaire: 129, total: 1161, ville: 'Paris', canal: 'boutique' },
  { date: '2024-05-06', produit: 'Ordinateur Pro', categorie: 'Électronique', quantite: 4, prix_unitaire: 899, total: 3596, ville: 'Paris', canal: 'en ligne' },
  { date: '2024-05-13', produit: 'Support écran', categorie: 'Mobilier', quantite: 8, prix_unitaire: 45, total: 360, ville: 'Marseille', canal: 'en ligne' },
  { date: '2024-05-20', produit: 'Souris gaming', categorie: 'Accessoires', quantite: 10, prix_unitaire: 49, total: 490, ville: 'Toulouse', canal: 'en ligne' },
  { date: '2024-05-27', produit: 'Écran 27"', categorie: 'Électronique', quantite: 4, prix_unitaire: 329, total: 1316, ville: 'Paris', canal: 'en ligne' },
  { date: '2024-06-03', produit: 'Webcam HD', categorie: 'Accessoires', quantite: 18, prix_unitaire: 89, total: 1602, ville: 'Paris', canal: 'en ligne' },
  { date: '2024-06-10', produit: 'Ordinateur Pro', categorie: 'Électronique', quantite: 2, prix_unitaire: 899, total: 1798, ville: 'Lyon', canal: 'en ligne' },
  { date: '2024-06-12', produit: 'Casque audio', categorie: 'Accessoires', quantite: 9, prix_unitaire: 79, total: 711, ville: 'Lille', canal: 'en ligne' },
  { date: '2024-06-18', produit: 'SSD 1 To', categorie: 'Électronique', quantite: 22, prix_unitaire: 99, total: 2178, ville: 'Paris', canal: 'en ligne' },
  { date: '2024-06-22', produit: 'Clavier mécanique', categorie: 'Accessoires', quantite: 12, prix_unitaire: 129, total: 1548, ville: 'Paris', canal: 'en ligne' },
  { date: '2024-06-25', produit: 'Ordinateur Pro', categorie: 'Électronique', quantite: 3, prix_unitaire: 899, total: 2697, ville: 'Paris', canal: 'en ligne' },
  { date: '2024-06-28', produit: 'Support écran', categorie: 'Mobilier', quantite: 14, prix_unitaire: 45, total: 630, ville: 'Toulouse', canal: 'en ligne' },
]

export const DEMO_ROW_COUNT = DEMO_DATA.length
