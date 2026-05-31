import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  // Registrar hit de acesso ao site (Público)
  @Post('hit')
  async registerHit() {
    await this.analyticsService.registerHit();
    return { success: true };
  }

  // Obter consolidação de acessos e anúncios (Admin/Editor)
  @Get('stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor')
  async getStats() {
    return this.analyticsService.getAdminStats();
  }
}
