import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ClientsModule } from './clients/clients.module';
import { MesuresModule } from './mesures/mesures.module';
import { CommandesModule } from './commandes/commandes.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    ClientsModule,
    MesuresModule,
    CommandesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
