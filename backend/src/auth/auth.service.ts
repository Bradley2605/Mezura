import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}
  async register(email: string, password: string, nom: string) {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('Cet email est déjà utilisé');
    }
    const hash = await bcrypt.hash(password, 10);
    const user = await this.prisma.user.create({
      data: { email, password: hash, nom },
    });
    return { id: user.id, email: user.email, nom: user.nom };
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }
    const token = await this.jwt.signAsync({ sub: user.id, email: user.email });
    return { access_token: token };
  }

  async updateProfile(userId: number, data: { nom?: string; email?: string }) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException();
    }

    const nom = data.nom?.trim();
    const email = data.email?.trim();

    if (nom !== undefined && !nom) {
      throw new BadRequestException('Le nom ne peut pas être vide');
    }
    if (email !== undefined) {
      if (!/^\S+@\S+\.\S+$/.test(email)) {
        throw new BadRequestException('Adresse email invalide');
      }
      if (email !== user.email) {
        const existing = await this.prisma.user.findUnique({
          where: { email },
        });
        if (existing && existing.id !== userId) {
          throw new ConflictException('Cet email est déjà utilisé');
        }
      }
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        nom: nom ?? user.nom,
        email: email ?? user.email,
      },
      select: { id: true, email: true, nom: true },
    });
  }

  async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string,
  ) {
    if (!currentPassword || !newPassword) {
      throw new BadRequestException('Tous les champs sont requis');
    }
    if (newPassword.length < 6) {
      throw new BadRequestException(
        'Le nouveau mot de passe doit contenir au moins 6 caractères',
      );
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException();
    }
    if (!(await bcrypt.compare(currentPassword, user.password))) {
      throw new BadRequestException('Mot de passe actuel incorrect');
    }

    const hash = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hash },
    });
    return { success: true };
  }
}
