import { Controller, Get, Post, Put, Patch, Delete, Body, Param, UseGuards, ParseIntPipe } from '@nestjs/common';
import { AdsService } from './ads.service';
import { CreateAdDto } from './dto/create-ad.dto';
import { UpdateAdDto } from './dto/update-ad.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('ads')
export class AdsController {
  constructor(private readonly adsService: AdsService) {}

  // Endpoint público: Listar anúncios ativos no portal
  @Get()
  async getActive() {
    return this.adsService.findActive();
  }

  // Registrar clique no anúncio (público)
  @Patch(':id/click')
  async registerClick(@Param('id', ParseIntPipe) id: number) {
    await this.adsService.registerClick(id);
    return { success: true };
  }

  // Endpoints administrativos protegidos (JWT + Roles)

  // Listar todos os anúncios (ativos e inativos)
  @Get('admin/list')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor')
  async getAll() {
    return this.adsService.findAll();
  }

  // Criar novo banner
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor')
  async create(@Body() dto: CreateAdDto) {
    return this.adsService.create(dto);
  }

  // Editar banner existente
  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateAdDto) {
    return this.adsService.update(id, dto);
  }

  // Ativar / desativar banner
  @Patch(':id/toggle')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor')
  async toggleActive(@Param('id', ParseIntPipe) id: number) {
    return this.adsService.toggleActive(id);
  }

  // Excluir anúncio
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor')
  async delete(@Param('id', ParseIntPipe) id: number) {
    await this.adsService.delete(id);
    return { success: true, message: 'Anúncio removido com sucesso.' };
  }
}
