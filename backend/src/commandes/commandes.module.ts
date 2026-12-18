import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { CommandesService } from './commandes.service';
import { CommandesController } from './commandes.controller';
import { DashboardController } from './dashboard.controller';

@Module({
  imports: [PrismaModule],
  providers: [CommandesService],
  controllers: [CommandesController, DashboardController],
})
export class CommandesModule {}
