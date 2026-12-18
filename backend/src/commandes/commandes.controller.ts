import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { CommandesService } from './commandes.service';
import type { CommandeInput } from './commandes.service';

@UseGuards(AuthGuard)
@Controller('commandes')
export class CommandesController {
  constructor(private commandesService: CommandesService) {}

  @Post()
  create(@Request() req: AuthenticatedRequest, @Body() body: CommandeInput) {
    return this.commandesService.create(req.user.id, body);
  }

  @Get()
  findAll(
    @Request() req: AuthenticatedRequest,
    @Query('statut') statut?: string,
  ) {
    return this.commandesService.findAll(req.user.id, statut);
  }

  @Get(':id')
  findOne(
    @Request() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.commandesService.findOne(req.user.id, id);
  }

  @Patch(':id')
  update(
    @Request() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: CommandeInput,
  ) {
    return this.commandesService.update(req.user.id, id, body);
  }

  @Delete(':id')
  remove(
    @Request() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.commandesService.remove(req.user.id, id);
  }
}
