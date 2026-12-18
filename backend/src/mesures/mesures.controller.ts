import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Put,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { MesuresService } from './mesures.service';
import type { MesureInput } from './mesures.service';

@UseGuards(AuthGuard)
@Controller('clients/:clientId/mesures')
export class MesuresController {
  constructor(private mesuresService: MesuresService) {}

  @Get()
  list(
    @Request() req: AuthenticatedRequest,
    @Param('clientId', ParseIntPipe) clientId: number,
  ) {
    return this.mesuresService.list(req.user.id, clientId);
  }

  @Put()
  upsertMany(
    @Request() req: AuthenticatedRequest,
    @Param('clientId', ParseIntPipe) clientId: number,
    @Body() body: MesureInput[],
  ) {
    return this.mesuresService.upsertMany(req.user.id, clientId, body);
  }

  @Delete(':mesureId')
  remove(
    @Request() req: AuthenticatedRequest,
    @Param('clientId', ParseIntPipe) clientId: number,
    @Param('mesureId', ParseIntPipe) mesureId: number,
  ) {
    return this.mesuresService.remove(req.user.id, clientId, mesureId);
  }
}
