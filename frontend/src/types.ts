export type Genre = 'FEMME' | 'HOMME'

export type CategorieMesure = 'CORSAGE' | 'JUPE' | 'PANTALON' | 'AUTRE'

export type StatutCommande = 'EN_COURS' | 'LIVREE'

export type User = {
  id: number
  email: string
  nom: string
}

export type Client = {
  id: number
  nom: string
  prenom: string | null
  code: string | null
  telephone: string | null
  adresse: string | null
  genre: Genre
  notes: string | null
  userId: number
  createdAt: string
  updatedAt: string
}

export type Mesure = {
  id: number
  categorie: CategorieMesure
  nom: string
  valeur: number
  clientId: number
  updatedAt: string
}

export type CommandeClient = {
  id: number
  nom: string
  prenom: string | null
  telephone: string | null
}

export type Commande = {
  id: number
  habit: string
  prix: number
  avance: number
  dateLimite: string
  urgent: boolean
  statut: StatutCommande
  clientId: number
  client: CommandeClient
  userId: number
  createdAt: string
  updatedAt: string
}

export type DashboardData = {
  stats: {
    enCours: number
    enRetard: number
    resteAEncaisser: number
  }
  commandesALivrer: Commande[]
}
