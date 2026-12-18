import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { CommandesService } from './commandes.service';

@UseGuards(AuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private commandesService: CommandesService) {}

  @Get()
  get(@Request() req: AuthenticatedRequest) {
    return this.commandesService.dashboard(req.user.id);
  }
}
