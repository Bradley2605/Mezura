import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { MesuresService } from './mesures.service';
import { MesuresController } from './mesures.controller';

@Module({
  imports: [PrismaModule],
  providers: [MesuresService],
  controllers: [MesuresController],
})
export class MesuresModule {}
