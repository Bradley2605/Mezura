import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { ClientsService } from './clients.service';
import type { ClientData } from './clients.service';

@UseGuards(AuthGuard)
@Controller('clients')
export class ClientsController {
  constructor(private clientsService: ClientsService) {}

  @Post()
  create(@Request() req: AuthenticatedRequest, @Body() body: ClientData) {
    return this.clientsService.create(req.user.id, body);
  }

  @Get()
  findAll(@Request() req: AuthenticatedRequest) {
    return this.clientsService.findAll(req.user.id);
  }

  @Get(':id')
  findOne(
    @Request() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.clientsService.findOne(req.user.id, id);
  }

  @Patch(':id')
  update(
    @Request() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: ClientData,
  ) {
    return this.clientsService.update(req.user.id, id, body);
  }

  @Delete(':id')
  remove(
    @Request() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.clientsService.remove(req.user.id, id);
  }
}
