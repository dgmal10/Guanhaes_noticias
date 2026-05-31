import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DeepPartial, In } from 'typeorm';
import { Ad } from './entities/ad.entity';
import { CreateAdDto } from './dto/create-ad.dto';
import { UpdateAdDto } from './dto/update-ad.dto';

@Injectable()
export class AdsService {
  constructor(
    @InjectRepository(Ad)
    private readonly adRepository: Repository<Ad>,
  ) {}

  // Criar banner
  async create(dto: CreateAdDto): Promise<Ad> {
    const ad = this.adRepository.create({
      ...dto,
      data_inicio: dto.data_inicio ? new Date(dto.data_inicio) : null,
      data_fim: dto.data_fim ? new Date(dto.data_fim) : null,
    } as DeepPartial<Ad>);
    return this.adRepository.save(ad);
  }

  // Listar todos os banners (Admin)
  async findAll(): Promise<Ad[]> {
    return this.adRepository.find({ order: { created_at: 'DESC' } });
  }

  // Listar banners ativos no momento (Público) e incrementar visualizações
  async findActive(): Promise<Ad[]> {
    const now = new Date();
    const activeAds = await this.adRepository
      .createQueryBuilder('ad')
      .where('ad.ativo = :ativo', { ativo: true })
      .andWhere('(ad.data_inicio IS NULL OR ad.data_inicio <= :now)', { now })
      .andWhere('(ad.data_fim IS NULL OR ad.data_fim >= :now)', { now })
      .getMany();

    if (activeAds.length > 0) {
      const ids = activeAds.map((ad) => ad.id);
      this.adRepository.increment({ id: In(ids) }, 'views', 1).catch((err) => {
        console.error('Erro ao incrementar visualizações dos anúncios:', err.message);
      });
    }

    return activeAds;
  }

  // Buscar por ID
  async findOne(id: number): Promise<Ad> {
    const ad = await this.adRepository.findOne({ where: { id } });
    if (!ad) {
      throw new NotFoundException('Anúncio não encontrado.');
    }
    return ad;
  }

  // Editar banner
  async update(id: number, dto: UpdateAdDto): Promise<Ad> {
    const ad = await this.findOne(id);
    
    if (dto.data_inicio !== undefined) {
      ad.data_inicio = dto.data_inicio ? new Date(dto.data_inicio) : null;
    }
    if (dto.data_fim !== undefined) {
      ad.data_fim = dto.data_fim ? new Date(dto.data_fim) : null;
    }

    // Mescla os demais atributos
    const { data_inicio, data_fim, ...rest } = dto;
    Object.assign(ad, rest);
    
    return this.adRepository.save(ad);
  }

  // Registrar clique no anúncio
  async registerClick(id: number): Promise<void> {
    await this.findOne(id); // Garante que existe
    await this.adRepository.increment({ id }, 'clicks', 1);
  }

  // Ativar ou Desativar
  async toggleActive(id: number): Promise<Ad> {
    const ad = await this.findOne(id);
    ad.ativo = !ad.ativo;
    return this.adRepository.save(ad);
  }

  // Excluir banner
  async delete(id: number): Promise<void> {
    const ad = await this.findOne(id);
    await this.adRepository.remove(ad);
  }
}
