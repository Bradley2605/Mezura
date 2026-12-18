import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const CATEGORIES = ['CORSAGE', 'JUPE', 'PANTALON', 'AUTRE'] as const;

export type CategorieMesure = (typeof CATEGORIES)[number];

export type MesureInput = {
  categorie?: string;
  nom?: string;
  valeur?: number;
};

@Injectable()
export class MesuresService {
  constructor(private prisma: PrismaService) {}

  private async assertClient(userId: number, clientId: number) {
    const client = await this.prisma.client.findFirst({
      where: { id: clientId, userId },
      select: { id: true },
    });

    if (!client) {
      throw new NotFoundException('Client introuvable');
    }
  }

  async list(userId: number, clientId: number) {
    await this.assertClient(userId, clientId);

    return this.prisma.mesure.findMany({
      where: { clientId },
      orderBy: [{ categorie: 'asc' }, { nom: 'asc' }],
    });
  }

  async upsertMany(userId: number, clientId: number, mesures: MesureInput[]) {
    await this.assertClient(userId, clientId);

    if (!Array.isArray(mesures)) {
      throw new BadRequestException('Liste de mesures invalide');
    }

    const clean = mesures.map((mesure) => {
      const categorie = (mesure.categorie ?? 'AUTRE') as CategorieMesure;
      if (!CATEGORIES.includes(categorie)) {
        throw new BadRequestException('Catégorie de mesure invalide');
      }

      const nom = (mesure.nom ?? '').trim();
      if (!nom) {
        throw new BadRequestException('Le nom de la mesure est obligatoire');
      }

      if (
        typeof mesure.valeur !== 'number' ||
        !Number.isFinite(mesure.valeur)
      ) {
        throw new BadRequestException('Valeur de mesure invalide');
      }

      return { categorie, nom, valeur: mesure.valeur };
    });

    await this.prisma.$transaction(
      clean.map((mesure) =>
        this.prisma.mesure.upsert({
          where: {
            clientId_categorie_nom: {
              clientId,
              categorie: mesure.categorie,
              nom: mesure.nom,
            },
          },
          update: { valeur: mesure.valeur },
          create: {
            clientId,
            categorie: mesure.categorie,
            nom: mesure.nom,
            valeur: mesure.valeur,
          },
        }),
      ),
    );

    return this.list(userId, clientId);
  }

  async remove(userId: number, clientId: number, mesureId: number) {
    await this.assertClient(userId, clientId);

    const mesure = await this.prisma.mesure.findFirst({
      where: { id: mesureId, clientId },
      select: { id: true },
    });

    if (!mesure) {
      throw new NotFoundException('Mesure introuvable');
    }

    await this.prisma.mesure.delete({ where: { id: mesureId } });

    return { success: true };
  }
}
