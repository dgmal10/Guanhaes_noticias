import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { News } from './entities/news.entity';
import { Category } from './entities/category.entity';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';

@Injectable()
export class NewsService {
  constructor(
    @InjectRepository(News)
    private readonly newsRepository: Repository<News>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  // Helper para gerar Slugs a partir de títulos (compatível com SEO)
  private slugify(text: string): string {
    const slug = text
      .toString()
      .toLowerCase()
      .normalize('NFD') // Separa caracteres de acentuação
      .replace(/[\u0300-\u036f]/g, '') // Remove acentos
      .replace(/[^\w\s-]/g, '') // Remove caracteres não alfanuméricos exceto espaços e hifens
      .replace(/\s+/g, '-') // Converte espaços em hifens
      .replace(/-+/g, '-') // Agrupa hifens múltiplos
      .trim();
    return slug;
  }

  // Gera slug único verificando duplicatas
  private async generateUniqueSlug(title: string): Promise<string> {
    const baseSlug = this.slugify(title);
    let slug = baseSlug;
    let count = 0;
    while (await this.newsRepository.findOne({ where: { slug } })) {
      count++;
      slug = `${baseSlug}-${count}`;
    }
    return slug;
  }

  // Criar notícia
  async create(dto: CreateNewsDto, autorId: number): Promise<News> {
    const slug = await this.generateUniqueSlug(dto.titulo);
    const news = this.newsRepository.create({
      ...dto,
      slug,
      autor_id: autorId,
    });
    return this.newsRepository.save(news);
  }

  // Listagem com busca, categoria e paginação
  async findAll(options: {
    busca?: string;
    categoriaId?: number;
    pagina?: number;
    limite?: number;
    apenasPublicadas?: boolean;
  }) {
    const pagina = options.pagina || 1;
    const limite = options.limite || 10;
    const skip = (pagina - 1) * limite;

    const where: any = {};

    if (options.apenasPublicadas !== false) {
      where.publicado = true;
    }

    if (options.categoriaId) {
      where.categoria_id = options.categoriaId;
    }

    let searchCondition = {};
    if (options.busca) {
      where.titulo = Like(`%${options.busca}%`);
      // O TypeORM permite arrays para condições OR se necessário, mas simplificaremos por título
    }

    const [items, total] = await this.newsRepository.findAndCount({
      where,
      relations: { categoria: true, autor: true },
      order: { created_at: 'DESC' },
      skip,
      take: limite,
    });

    // Remove senhas dos autores por segurança
    items.forEach(item => {
      if (item.autor) {
        item.autor.senha = undefined;
      }
    });

    return {
      items,
      total,
      pagina,
      limite,
      totalPaginas: Math.ceil(total / limite),
    };
  }

  // Buscar por slug
  async findOneBySlug(slug: string): Promise<News> {
    const news = await this.newsRepository.findOne({
      where: { slug },
      relations: { categoria: true, autor: true },
    });
    if (!news) {
      throw new NotFoundException('Notícia não encontrada.');
    }
    if (news.autor) {
      news.autor.senha = undefined;
    }
    return news;
  }

  // Buscar por ID
  async findOne(id: number): Promise<News> {
    const news = await this.newsRepository.findOne({
      where: { id },
      relations: { categoria: true, autor: true },
    });
    if (!news) {
      throw new NotFoundException('Notícia não encontrada.');
    }
    if (news.autor) {
      news.autor.senha = undefined;
    }
    return news;
  }

  // Editar notícia
  async update(id: number, dto: UpdateNewsDto): Promise<News> {
    const news = await this.findOne(id);
    
    if (dto.titulo && dto.titulo !== news.titulo) {
      news.slug = await this.generateUniqueSlug(dto.titulo);
    }

    Object.assign(news, dto);
    return this.newsRepository.save(news);
  }

  // Excluir notícia física do banco
  async delete(id: number): Promise<void> {
    const news = await this.findOne(id);
    await this.newsRepository.remove(news);
  }

  // Alternar status de publicação
  async togglePublish(id: number, publicado: boolean): Promise<News> {
    const news = await this.findOne(id);
    news.publicado = publicado;
    return this.newsRepository.save(news);
  }

  // Listar todas as categorias
  async findAllCategories(): Promise<Category[]> {
    return this.categoryRepository.find({ order: { nome: 'ASC' } });
  }

  // Semear categorias se estiver vazio
  async seedCategories(): Promise<void> {
    const count = await this.categoryRepository.count();
    if (count === 0) {
      console.log('Semeando categorias iniciais...');
      const defaultCategories = [
        'Guanhães', 'Minas Gerais', 'Brasil', 'Mundo',
        'Economia', 'Negócios', 'Tecnologia', 'Esportes', 'Saúde'
      ];
      for (const name of defaultCategories) {
        await this.categoryRepository.save({ nome: name });
      }
      console.log('Categorias iniciais criadas com sucesso!');
    }
  }
}
