import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type Genre = 'FEMME' | 'HOMME';

export type ClientData = {
  nom?: string;
  prenom?: string;
  code?: string;
  telephone?: string;
  adresse?: string;
  genre?: Genre;
  notes?: string;
};

@Injectable()
export class ClientsService {
  constructor(private prisma: PrismaService) {}

  create(userId: number, data: ClientData) {
    if (!data.nom) {
      throw new BadRequestException('Le nom est obligatoire');
    }

    return this.prisma.client.create({
      data: {
        nom: data.nom,
        prenom: data.prenom,
        code: data.code,
        telephone: data.telephone,
        adresse: data.adresse,
        genre: data.genre,
        notes: data.notes,
        userId,
      },
    });
  }

  findAll(userId: number) {
    return this.prisma.client.findMany({
      where: { userId },
      orderBy: { nom: 'asc' },
    });
  }

  async findOne(userId: number, id: number) {
    const client = await this.prisma.client.findFirst({
      where: { id, userId },
    });

    if (!client) {
      throw new NotFoundException('Client introuvable');
    }

    return client;
  }

  async update(userId: number, id: number, data: ClientData) {
    await this.findOne(userId, id);

    return this.prisma.client.update({
      where: { id },
      data: {
        nom: data.nom,
        prenom: data.prenom,
        code: data.code,
        telephone: data.telephone,
        adresse: data.adresse,
        genre: data.genre,
        notes: data.notes,
      },
    });
  }

  async remove(userId: number, id: number) {
    await this.findOne(userId, id);
    await this.prisma.client.delete({ where: { id } });
    return { success: true };
  }
}
