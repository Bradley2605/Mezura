-- CreateEnum
CREATE TYPE "CategorieMesure" AS ENUM ('CORSAGE', 'JUPE', 'PANTALON', 'AUTRE');

-- CreateEnum
CREATE TYPE "StatutCommande" AS ENUM ('EN_COURS', 'LIVREE');

-- AlterTable
ALTER TABLE "Client" ADD COLUMN     "code" TEXT,
ADD COLUMN     "prenom" TEXT;

-- CreateTable
CREATE TABLE "Mesure" (
    "id" SERIAL NOT NULL,
    "categorie" "CategorieMesure" NOT NULL DEFAULT 'AUTRE',
    "nom" TEXT NOT NULL,
    "valeur" DOUBLE PRECISION NOT NULL,
    "clientId" INTEGER NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Mesure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Commande" (
    "id" SERIAL NOT NULL,
    "habit" TEXT NOT NULL,
    "prix" INTEGER NOT NULL,
    "avance" INTEGER NOT NULL DEFAULT 0,
    "dateLimite" TIMESTAMP(3) NOT NULL,
    "urgent" BOOLEAN NOT NULL DEFAULT false,
    "statut" "StatutCommande" NOT NULL DEFAULT 'EN_COURS',
    "clientId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Commande_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Mesure_clientId_categorie_nom_key" ON "Mesure"("clientId", "categorie", "nom");

-- AddForeignKey
ALTER TABLE "Mesure" ADD CONSTRAINT "Mesure_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Commande" ADD CONSTRAINT "Commande_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Commande" ADD CONSTRAINT "Commande_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
