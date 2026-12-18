import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const STATUTS = ['EN_COURS', 'LIVREE'] as const;

export type StatutCommande = (typeof STATUTS)[number];

export type CommandeInput = {
  clientId?: number;
  habit?: string;
  prix?: number;
  avance?: number;
  dateLimite?: string;
  urgent?: boolean;
  statut?: string;
};

type CommandeUpdate = {
  clientId?: number;
  habit?: string;
  prix?: number;
  avance?: number;
  dateLimite?: Date;
  urgent?: boolean;
  statut?: StatutCommande;
};

const CLIENT_SELECT = {
  id: true,
  nom: true,
  prenom: true,
  telephone: true,
} as const;

function dateKey(date: Date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function todayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

@Injectable()
export class CommandesService {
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

  private parseStatut(statut?: string): StatutCommande | undefined {
    if (statut === undefined) {
      return undefined;
    }

    if (!STATUTS.includes(statut as StatutCommande)) {
      throw new BadRequestException('Statut invalide');
    }

    return statut as StatutCommande;
  }

  private parseDate(value?: string): Date | undefined {
    if (value === undefined) {
      return undefined;
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Date limite invalide');
    }

    return date;
  }

  private parsePrix(value?: number) {
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
      throw new BadRequestException('Prix invalide');
    }

    return value;
  }

  private parseAvance(value?: number) {
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
      throw new BadRequestException('Avance invalide');
    }

    return value;
  }

  async create(userId: number, data: CommandeInput) {
    if (typeof data.clientId !== 'number') {
      throw new BadRequestException('Client obligatoire');
    }
    await this.assertClient(userId, data.clientId);

    const habit = (data.habit ?? '').trim();
    if (!habit) {
      throw new BadRequestException("L'habit est obligatoire");
    }

    const dateLimite = this.parseDate(data.dateLimite);
    if (!dateLimite) {
      throw new BadRequestException('Date limite obligatoire');
    }

    return this.prisma.commande.create({
      data: {
        habit,
        prix: this.parsePrix(data.prix),
        avance: data.avance === undefined ? 0 : this.parseAvance(data.avance),
        dateLimite,
        urgent: data.urgent ?? false,
        statut: this.parseStatut(data.statut) ?? 'EN_COURS',
        clientId: data.clientId,
        userId,
      },
      include: { client: { select: CLIENT_SELECT } },
    });
  }

  findAll(userId: number, statut?: string) {
    const parsed = this.parseStatut(statut);

    return this.prisma.commande.findMany({
      where: { userId, ...(parsed ? { statut: parsed } : {}) },
      include: { client: { select: CLIENT_SELECT } },
      orderBy: [{ urgent: 'desc' }, { dateLimite: 'asc' }],
    });
  }

  async findOne(userId: number, id: number) {
    const commande = await this.prisma.commande.findFirst({
      where: { id, userId },
      include: { client: { select: CLIENT_SELECT } },
    });

    if (!commande) {
      throw new NotFoundException('Commande introuvable');
    }

    return commande;
  }

  async update(userId: number, id: number, data: CommandeInput) {
    await this.findOne(userId, id);

    const update: CommandeUpdate = {};

    if (data.clientId !== undefined) {
      if (typeof data.clientId !== 'number') {
        throw new BadRequestException('Client invalide');
      }
      await this.assertClient(userId, data.clientId);
      update.clientId = data.clientId;
    }

    if (data.habit !== undefined) {
      const habit = data.habit.trim();
      if (!habit) {
        throw new BadRequestException("L'habit est obligatoire");
      }
      update.habit = habit;
    }

    if (data.prix !== undefined) {
      update.prix = this.parsePrix(data.prix);
    }

    if (data.avance !== undefined) {
      update.avance = this.parseAvance(data.avance);
    }

    if (data.dateLimite !== undefined) {
      update.dateLimite = this.parseDate(data.dateLimite);
    }

    if (data.urgent !== undefined) {
      update.urgent = Boolean(data.urgent);
    }

    if (data.statut !== undefined) {
      update.statut = this.parseStatut(data.statut);
    }

    return this.prisma.commande.update({
      where: { id },
      data: update,
      include: { client: { select: CLIENT_SELECT } },
    });
  }

  async remove(userId: number, id: number) {
    await this.findOne(userId, id);
    await this.prisma.commande.delete({ where: { id } });
    return { success: true };
  }

  async dashboard(userId: number) {
    const commandes = await this.prisma.commande.findMany({
      where: { userId },
      include: { client: { select: CLIENT_SELECT } },
      orderBy: [{ urgent: 'desc' }, { dateLimite: 'asc' }],
    });

    const today = todayKey();
    const enCours = commandes.filter(
      (commande) => commande.statut === 'EN_COURS',
    );
    const enRetard = enCours.filter(
      (commande) => dateKey(commande.dateLimite) < today,
    );
    const resteAEncaisser = enCours.reduce(
      (total, commande) => total + Math.max(0, commande.prix - commande.avance),
      0,
    );

    return {
      stats: {
        enCours: enCours.length,
        enRetard: enRetard.length,
        resteAEncaisser,
      },
      commandesALivrer: enCours,
    };
  }
}
