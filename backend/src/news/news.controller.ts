import { Controller, Get, Post, Put, Patch, Delete, Body, Param, Query, UseGuards, Req, ParseIntPipe, Delete as DeleteMethod } from '@nestjs/common';
import { NewsService } from './news.service';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('news')
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  // 1. ENDPOINTS PÚBLICOS

  // Listar todas as notícias com filtros e paginação
  @Get()
  async findAll(
    @Query('busca') busca?: string,
    @Query('categoriaId') categoriaId?: string,
    @Query('pagina') pagina?: string,
    @Query('limite') limite?: string,
  ) {
    return this.newsService.findAll({
      busca,
      categoriaId: categoriaId ? parseInt(categoriaId, 10) : undefined,
      pagina: pagina ? parseInt(pagina, 10) : 1,
      limite: limite ? parseInt(limite, 10) : 10,
      apenasPublicadas: true, // Público só vê publicadas
    });
  }

  // Obter categorias para a navbar
  @Get('categories')
  async getCategories() {
    return this.newsService.findAllCategories();
  }

  // Buscar notícia específica por Slug amigável (SEO)
  @Get(':slug')
  async findOneBySlug(@Param('slug') slug: string) {
    return this.newsService.findOneBySlug(slug);
  }

  // 2. ENDPOINTS PROTEGIDOS (Painel Admin)

  // Listagem de notícias no painel admin (inclui não publicadas)
  @Get('admin/list')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor', 'redator')
  async findAllAdmin(
    @Query('busca') busca?: string,
    @Query('categoriaId') categoriaId?: string,
    @Query('pagina') pagina?: string,
    @Query('limite') limite?: string,
  ) {
    return this.newsService.findAll({
      busca,
      categoriaId: categoriaId ? parseInt(categoriaId, 10) : undefined,
      pagina: pagina ? parseInt(pagina, 10) : 1,
      limite: limite ? parseInt(limite, 10) : 20,
      apenasPublicadas: false, // Admin vê tudo
    });
  }

  // Criar notícia
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor', 'redator')
  async create(@Body() dto: CreateNewsDto, @Req() req: any) {
    return this.newsService.create(dto, req.user.id);
  }

  // Editar notícia
  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor', 'redator')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateNewsDto) {
    return this.newsService.update(id, dto);
  }

  // Publicar / despublicar
  @Patch(':id/publicar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor') // Redatores geralmente apenas escrevem, admins/editores publicam
  async togglePublish(
    @Param('id', ParseIntPipe) id: number,
    @Body('publicado') publicado: boolean,
  ) {
    return this.newsService.togglePublish(id, publicado);
  }

  // Deletar notícia
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor')
  async delete(@Param('id', ParseIntPipe) id: number) {
    await this.newsService.delete(id);
    return { success: true, message: 'Notícia excluída com sucesso.' };
  }
}
