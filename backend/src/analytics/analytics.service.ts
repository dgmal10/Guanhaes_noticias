import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SiteAccess } from './entities/site-access.entity';
import { Ad } from '../ads/entities/ad.entity';
import { News } from '../news/entities/news.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(SiteAccess)
    private readonly siteAccessRepository: Repository<SiteAccess>,
    @InjectRepository(Ad)
    private readonly adRepository: Repository<Ad>,
    @InjectRepository(News)
    private readonly newsRepository: Repository<News>,
  ) {}

  // Registrar um acesso (hit) no site
  async registerHit(): Promise<void> {
    const today = new Date().toLocaleDateString('en-CA'); // Retorna YYYY-MM-DD no timezone local/UTC dependendo do ambiente
    
    // Tenta atualizar o contador do dia atual
    const updateResult = await this.siteAccessRepository.update(
      { data: today },
      { acessos: () => 'acessos + 1' }
    );

    // Se nenhuma linha foi afetada, significa que a data de hoje ainda não tem registro
    if (updateResult.affected === 0) {
      try {
        await this.siteAccessRepository.save({ data: today, acessos: 1 });
      } catch (err) {
        // Fallback de concorrência: se outra thread inseriu nesse meio tempo, tenta o update novamente
        await this.siteAccessRepository.update(
          { data: today },
          { acessos: () => 'acessos + 1' }
        );
      }
    }
  }

  // Consolidar estatísticas administrativas
  async getAdminStats() {
    // 1. Total de acessos históricos acumulados
    const accessSumQuery = await this.siteAccessRepository
      .createQueryBuilder('access')
      .select('SUM(access.acessos)', 'total')
      .getRawOne();
    const totalAccesses = parseInt(accessSumQuery?.total || '0', 10);

    // 2. Histórico de visitas diárias nos últimos 30 dias
    const dailyAccesses = await this.siteAccessRepository.find({
      order: { data: 'ASC' },
      take: 30,
    });

    // 3. Contagem total de notícias
    const totalNews = await this.newsRepository.count();

    // 4. Estatísticas de Anúncios (Investimento total e performance)
    const ads = await this.adRepository.find({
      order: { created_at: 'DESC' },
    });

    let totalAdInvestment = 0;
    let activeAdInvestment = 0;
    let totalAdViews = 0;
    let totalAdClicks = 0;
    let activeAdsCount = 0;

    const adPerformanceList = ads.map((ad) => {
      const precoNum = parseFloat(ad.preco as any) || 0;
      totalAdInvestment += precoNum;
      totalAdViews += ad.views || 0;
      totalAdClicks += ad.clicks || 0;

      if (ad.ativo) {
        activeAdInvestment += precoNum;
        activeAdsCount++;
      }

      const ctr = ad.views > 0 ? ((ad.clicks / ad.views) * 100) : 0;
      const cpc = ad.clicks > 0 ? (precoNum / ad.clicks) : 0;

      return {
        id: ad.id,
        empresa: ad.empresa,
        posicao: ad.posicao,
        ativo: ad.ativo,
        preco: precoNum,
        views: ad.views,
        clicks: ad.clicks,
        ctr: parseFloat(ctr.toFixed(2)),
        cpc: parseFloat(cpc.toFixed(2)),
        data_inicio: ad.data_inicio,
        data_fim: ad.data_fim,
      };
    });

    const averageCtr = totalAdViews > 0 ? ((totalAdClicks / totalAdViews) * 100) : 0;

    return {
      totalAccesses,
      totalNews,
      activeAdsCount,
      totalAdInvestment: parseFloat(totalAdInvestment.toFixed(2)),
      activeAdInvestment: parseFloat(activeAdInvestment.toFixed(2)),
      totalAdViews,
      totalAdClicks,
      averageCtr: parseFloat(averageCtr.toFixed(2)),
      dailyAccesses,
      adPerformance: adPerformanceList,
    };
  }
}
