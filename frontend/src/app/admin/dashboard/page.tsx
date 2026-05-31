'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api, getUserSession, UserSession, API_BASE_URL } from '../../../services/api';
import { 
  Newspaper, Megaphone, Users, Plus, Edit2, Trash2, CheckCircle2, XCircle, 
  Upload, Film, Volume2, Calendar, FileText, ChevronRight, UserPlus, Eye,
  BarChart2, DollarSign, MousePointerClick, TrendingUp
} from 'lucide-react';

export default function AdminDashboard() {
  const router = useRouter();
  const [session, setSession] = useState<UserSession | null>(null);
  const [activeTab, setActiveTab] = useState<'stats' | 'news' | 'ads' | 'users'>('stats');
  const [categories, setCategories] = useState<any[]>([]);

  // Dados das tabelas
  const [news, setNews] = useState<any[]>([]);
  const [ads, setAds] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Estados dos formulários (Modais)
  const [newsModalOpen, setNewsModalOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<any | null>(null);
  const [newsForm, setNewsForm] = useState({
    titulo: '',
    subtitulo: '',
    conteudo: '',
    imagem_capa: '',
    video_url: '',
    audio_url: '',
    categoria_id: '',
    publicado: false
  });

  const [adModalOpen, setAdModalOpen] = useState(false);
  const [editingAd, setEditingAd] = useState<any | null>(null);
  const [adForm, setAdForm] = useState({
    empresa: '',
    banner: '',
    link: '',
    posicao: 'topo' as 'topo' | 'lateral' | 'rodape' | 'meio',
    ativo: true,
    data_inicio: '',
    data_fim: '',
    preco: '0'
  });

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [userForm, setUserForm] = useState({
    nome: '',
    email: '',
    senha: '',
    role: 'redator' as 'admin' | 'editor' | 'redator',
    ativo: true
  });

  // Estado Geral de upload
  const [uploadingField, setUploadingField] = useState<'imagem_capa' | 'audio_url' | 'banner' | null>(null);

  // Protege a rota e inicia os dados
  useEffect(() => {
    const userSession = getUserSession();
    if (!userSession) {
      router.push('/admin/login');
      return;
    }
    setSession(userSession);
    loadData(userSession);
  }, []);

  const loadData = async (userSession: UserSession) => {
    try {
      setLoading(true);
      const [cats, newsRes] = await Promise.all([
        api.getCategories(),
        api.getAdminNews({ limite: 100 })
      ]);
      setCategories(cats);
      setNews(newsRes.items);

      if (userSession.role === 'admin' || userSession.role === 'editor') {
        const [adsRes, statsRes] = await Promise.all([
          api.getAdminAds(),
          api.getStats()
        ]);
        setAds(adsRes);
        setStats(statsRes);
      }
      if (userSession.role === 'admin') {
        const usersRes = await api.getUsers();
        setUsers(usersRes);
      }
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
    } finally {
      setLoading(false);
    }
  };

  // UPLOAD DE ARQUIVOS
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'imagem_capa' | 'audio_url' | 'banner') => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingField(field);
      const res = await api.uploadFile(file);
      
      if (field === 'imagem_capa' || field === 'audio_url') {
        setNewsForm(prev => ({ ...prev, [field]: res.url }));
      } else if (field === 'banner') {
        setAdForm(prev => ({ ...prev, banner: res.url }));
      }
      alert('Upload concluído com sucesso!');
    } catch (err: any) {
      alert(`Falha no upload: ${err.message}`);
    } finally {
      setUploadingField(null);
    }
  };

  // NOTÍCIAS ACTIONS
  const handleNewsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsForm.categoria_id) {
      alert('Escolha uma categoria!');
      return;
    }

    try {
      const payload = {
        ...newsForm,
        categoria_id: parseInt(newsForm.categoria_id, 10)
      };

      if (editingNews) {
        await api.updateNews(editingNews.id, payload);
      } else {
        await api.createNews(payload);
      }
      setNewsModalOpen(false);
      loadData(session!);
    } catch (err: any) {
      alert(`Erro: ${err.message}`);
    }
  };

  const openNewsCreate = () => {
    setEditingNews(null);
    setNewsForm({
      titulo: '',
      subtitulo: '',
      conteudo: '',
      imagem_capa: '',
      video_url: '',
      audio_url: '',
      categoria_id: categories[0]?.id ? String(categories[0].id) : '',
      publicado: true
    });
    setNewsModalOpen(true);
  };

  const openNewsEdit = (item: any) => {
    setEditingNews(item);
    setNewsForm({
      titulo: item.titulo,
      subtitulo: item.subtitulo || '',
      conteudo: item.conteudo || '',
      imagem_capa: item.imagem_capa || '',
      video_url: item.video_url || '',
      audio_url: item.audio_url || '',
      categoria_id: String(item.categoria_id),
      publicado: item.publicado
    });
    setNewsModalOpen(true);
  };

  const handleNewsTogglePublish = async (id: number, currentStatus: boolean) => {
    try {
      await api.togglePublishNews(id, !currentStatus);
      loadData(session!);
    } catch (err: any) {
      alert(`Erro: ${err.message}`);
    }
  };

  const handleNewsDelete = async (id: number) => {
    if (!confirm('Deseja realmente excluir esta notícia?')) return;
    try {
      await api.deleteNews(id);
      loadData(session!);
    } catch (err: any) {
      alert(`Erro: ${err.message}`);
    }
  };

  // PUBLICIDADE ACTIONS
  const handleAdSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...adForm,
        preco: parseFloat(adForm.preco) || 0,
        data_inicio: adForm.data_inicio || undefined,
        data_fim: adForm.data_fim || undefined
      };

      if (editingAd) {
        await api.updateAd(editingAd.id, payload);
      } else {
        await api.createAd(payload);
      }
      setAdModalOpen(false);
      loadData(session!);
    } catch (err: any) {
      alert(`Erro: ${err.message}`);
    }
  };

  const openAdCreate = () => {
    setEditingAd(null);
    setAdForm({
      empresa: '',
      banner: '',
      link: '',
      posicao: 'topo',
      ativo: true,
      data_inicio: '',
      data_fim: '',
      preco: '0'
    });
    setAdModalOpen(true);
  };

  const openAdEdit = (item: any) => {
    setEditingAd(item);
    setAdForm({
      empresa: item.empresa,
      banner: item.banner,
      link: item.link || '',
      posicao: item.posicao,
      ativo: item.ativo,
      data_inicio: item.data_inicio ? new Date(item.data_inicio).toISOString().substring(0, 16) : '',
      data_fim: item.data_fim ? new Date(item.data_fim).toISOString().substring(0, 16) : '',
      preco: String(item.preco || 0)
    });
    setAdModalOpen(true);
  };

  const handleAdToggle = async (id: number) => {
    try {
      await api.toggleAd(id);
      loadData(session!);
    } catch (err: any) {
      alert(`Erro: ${err.message}`);
    }
  };

  const handleAdDelete = async (id: number) => {
    if (!confirm('Deseja excluir este anúncio?')) return;
    try {
      await api.deleteAd(id);
      loadData(session!);
    } catch (err: any) {
      alert(`Erro: ${err.message}`);
    }
  };

  // USUÁRIOS ACTIONS
  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingUser) {
        const payload: any = { nome: userForm.nome, email: userForm.email, role: userForm.role };
        if (userForm.senha) payload.senha = userForm.senha;
        await api.updateUser(editingUser.id, payload);
      } else {
        await api.createUser(userForm);
      }
      setUserModalOpen(false);
      loadData(session!);
    } catch (err: any) {
      alert(`Erro: ${err.message}`);
    }
  };

  const openUserCreate = () => {
    setEditingUser(null);
    setUserForm({
      nome: '',
      email: '',
      senha: '',
      role: 'redator',
      ativo: true
    });
    setUserModalOpen(true);
  };

  const openUserEdit = (item: any) => {
    setEditingUser(item);
    setUserForm({
      nome: item.nome,
      email: item.email,
      senha: '', // Deixa vazia para não sobrescrever caso não queira mudar
      role: item.role,
      ativo: item.ativo
    });
    setUserModalOpen(true);
  };

  const handleUserDeactivate = async (id: number) => {
    if (!confirm('Deseja desativar este usuário? Ele não poderá fazer login.')) return;
    try {
      await api.deactivateUser(id);
      loadData(session!);
    } catch (err: any) {
      alert(`Erro: ${err.message}`);
    }
  };

  if (loading || !session) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* Header do Painel */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-4">
        <div>
          <h1 className="text-2xl font-black text-zinc-950 dark:text-white">Painel Administrativo</h1>
          <p className="text-xs text-zinc-500">
            Logado como: <strong>{session.nome}</strong> ({session.role.toUpperCase()})
          </p>
        </div>
        
        {/* Navegação de Abas */}
        <div className="flex bg-zinc-100 dark:bg-zinc-900 rounded-2xl p-1 text-xs font-bold gap-1 self-stretch md:self-auto">
          {(session.role === 'admin' || session.role === 'editor') && (
            <button 
              onClick={() => setActiveTab('stats')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-all ${
                activeTab === 'stats' 
                  ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-white shadow-sm' 
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              <BarChart2 className="h-4 w-4" /> Estatísticas
            </button>
          )}

          <button 
            onClick={() => setActiveTab('news')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-all ${
              activeTab === 'news' 
                ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-white shadow-sm' 
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <Newspaper className="h-4 w-4" /> Notícias
          </button>
          
          {(session.role === 'admin' || session.role === 'editor') && (
            <button 
              onClick={() => setActiveTab('ads')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-all ${
                activeTab === 'ads' 
                  ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-white shadow-sm' 
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              <Megaphone className="h-4 w-4" /> Publicidade
            </button>
          )}

          {session.role === 'admin' && (
            <button 
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-all ${
                activeTab === 'users' 
                  ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-white shadow-sm' 
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              <Users className="h-4 w-4" /> Usuários
            </button>
          )}
        </div>
      </div>

      {/* ABA ESTATÍSTICAS E DASHBOARD */}
      {activeTab === 'stats' && (session.role === 'admin' || session.role === 'editor') && stats && (
        <div className="flex flex-col gap-8">
          
          {/* Grid de Cards Informativos */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Acessos Totais */}
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl p-6 text-white shadow-md flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider opacity-85">Acessos ao Portal</span>
                <h4 className="text-3xl font-black mt-1">{stats.totalAccesses.toLocaleString('pt-BR')}</h4>
                <p className="text-[10px] mt-2 opacity-75">Visualizações de páginas acumuladas</p>
              </div>
              <div className="bg-white/10 p-3 rounded-2xl">
                <Eye className="h-8 w-8 text-white" />
              </div>
            </div>

            {/* Card 2: Receita com Anúncios */}
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-6 text-white shadow-md flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider opacity-85">Receita com Patrocínios</span>
                <h4 className="text-3xl font-black mt-1">R$ {stats.totalAdInvestment.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h4>
                <p className="text-[10px] mt-2 opacity-75">Ativos: R$ {stats.activeAdInvestment.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
              </div>
              <div className="bg-white/10 p-3 rounded-2xl">
                <DollarSign className="h-8 w-8 text-white" />
              </div>
            </div>

            {/* Card 3: Cliques de Anúncios */}
            <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl p-6 text-white shadow-md flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider opacity-85">Cliques em Banners</span>
                <h4 className="text-3xl font-black mt-1">{stats.totalAdClicks.toLocaleString('pt-BR')}</h4>
                <p className="text-[10px] mt-2 opacity-75">De um total de {stats.totalAdViews.toLocaleString('pt-BR')} exibições</p>
              </div>
              <div className="bg-white/10 p-3 rounded-2xl">
                <MousePointerClick className="h-8 w-8 text-white" />
              </div>
            </div>

            {/* Card 4: CTR Geral Médio */}
            <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-3xl p-6 text-white shadow-md flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider opacity-85">CTR Médio Geral</span>
                <h4 className="text-3xl font-black mt-1">{stats.averageCtr}%</h4>
                <p className="text-[10px] mt-2 opacity-75">Taxa de cliques (Clicks/Views)</p>
              </div>
              <div className="bg-white/10 p-3 rounded-2xl">
                <TrendingUp className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            
            {/* Coluna Esquerda: Histórico de Acessos Diários */}
            <div className="lg:col-span-1 flex flex-col gap-4">
              <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Histórico de Visitas Diárias</h3>
              <div className="border border-zinc-100 dark:border-zinc-800 rounded-3xl bg-white dark:bg-zinc-900 p-5 shadow-sm">
                <div className="flex flex-col gap-4">
                  {stats.dailyAccesses.slice(-7).reverse().map((day: any) => {
                    // Calcula a largura proporcional da barra
                    const maxAccess = Math.max(...stats.dailyAccesses.map((d: any) => d.acessos));
                    const percentage = maxAccess > 0 ? (day.acessos / maxAccess) * 100 : 0;
                    
                    // Formata a data de YYYY-MM-DD para DD/MM
                    const dateParts = day.data.split('-');
                    const formattedDate = dateParts.length === 3 ? `${dateParts[2]}/${dateParts[1]}` : day.data;

                    return (
                      <div key={day.data} className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-zinc-700 dark:text-zinc-300">{formattedDate}</span>
                          <span className="font-extrabold text-zinc-950 dark:text-white">{day.acessos} acessos</span>
                        </div>
                        <div className="w-full bg-zinc-100 dark:bg-zinc-850 h-2.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-blue-600 h-full rounded-full transition-all duration-500" 
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                  {stats.dailyAccesses.length === 0 && (
                    <p className="text-xs text-zinc-400 text-center py-6">Nenhum acesso registrado ainda.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Coluna Direita: Detalhamento de Performance dos Anúncios */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Desempenho de Campanhas Publicitárias</h3>
              <div className="overflow-x-auto rounded-3xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
                <table className="min-w-full text-left text-xs text-zinc-500 dark:text-zinc-400 font-sans">
                  <thead className="bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-4">Empresa</th>
                      <th className="px-6 py-4">Investimento</th>
                      <th className="px-6 py-4">Impressões</th>
                      <th className="px-6 py-4">Cliques</th>
                      <th className="px-6 py-4">CTR</th>
                      <th className="px-6 py-4">CPC</th>
                      <th className="px-6 py-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850">
                    {stats.adPerformance.map((ad: any) => (
                      <tr key={ad.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-950/30">
                        <td className="px-6 py-4 font-bold text-zinc-900 dark:text-white font-sans">
                          <div className="flex flex-col">
                            <span>{ad.empresa}</span>
                            <span className="text-[10px] text-zinc-400 font-normal uppercase mt-0.5">{ad.posicao}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-extrabold text-zinc-950 dark:text-white">
                          R$ {ad.preco.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-6 py-4">{ad.views.toLocaleString('pt-BR')}</td>
                        <td className="px-6 py-4">{ad.clicks.toLocaleString('pt-BR')}</td>
                        <td className="px-6 py-4 font-bold text-blue-600 dark:text-blue-400">{ad.ctr}%</td>
                        <td className="px-6 py-4">
                          {ad.clicks > 0 ? `R$ ${ad.cpc.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : 'N/A'}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                            ad.ativo 
                              ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600' 
                              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'
                          }`}>
                            {ad.ativo ? 'Ativo' : 'Pausado'}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {stats.adPerformance.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-6 py-8 text-center text-zinc-400">Nenhum anúncio cadastrado no sistema.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ABA NOTÍCIAS */}
      {activeTab === 'news' && (
        <div className="flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Gerenciamento de Matérias</h3>
            <button 
              onClick={openNewsCreate}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all"
            >
              <Plus className="h-4 w-4" /> Nova Notícia
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
            <table className="min-w-full text-left text-xs text-zinc-500 dark:text-zinc-400">
              <thead className="bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Capa</th>
                  <th className="px-6 py-4">Título</th>
                  <th className="px-6 py-4">Categoria</th>
                  <th className="px-6 py-4">Autor</th>
                  <th className="px-6 py-4">Data</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850">
                {news.map((item) => (
                  <tr key={item.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-950/30">
                    <td className="px-6 py-4">
                      <img 
                        src={item.imagem_capa ? (item.imagem_capa.startsWith('http') ? item.imagem_capa : (item.imagem_capa.startsWith('/uploads/') ? `${API_BASE_URL}${item.imagem_capa}` : item.imagem_capa)) : '/placeholder-news.jpg'} 
                        className="w-12 h-8 object-cover rounded-lg border border-zinc-100 dark:border-zinc-800" 
                      />
                    </td>
                    <td className="px-6 py-4 font-bold text-zinc-900 dark:text-white max-w-xs truncate">{item.titulo}</td>
                    <td className="px-6 py-4">
                      <span className="bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded text-[10px] font-semibold uppercase">{item.categoria?.nome}</span>
                    </td>
                    <td className="px-6 py-4">{item.autor?.nome}</td>
                    <td className="px-6 py-4">{new Date(item.created_at).toLocaleDateString('pt-BR')}</td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => handleNewsTogglePublish(item.id, item.publicado)}
                        disabled={session.role === 'redator'}
                        className={`flex items-center gap-1 font-bold ${
                          item.publicado ? 'text-emerald-600' : 'text-zinc-400'
                        }`}
                      >
                        {item.publicado ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                        {item.publicado ? 'Publicado' : 'Rascunho'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <Link href={`/noticias/${item.slug}`} target="_blank" className="inline-block p-1.5 hover:text-blue-600 transition-colors" title="Visualizar">
                        <Eye className="h-4 w-4" />
                      </Link>
                      <button onClick={() => openNewsEdit(item)} className="p-1.5 hover:text-blue-600 transition-colors" title="Editar">
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleNewsDelete(item.id)}
                        disabled={session.role === 'redator'}
                        className="p-1.5 hover:text-rose-600 disabled:opacity-40 transition-colors" 
                        title="Excluir"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ABA PUBLICIDADE */}
      {activeTab === 'ads' && (session.role === 'admin' || session.role === 'editor') && (
        <div className="flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Banners de Patrocinadores</h3>
            <button 
              onClick={openAdCreate}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all"
            >
              <Plus className="h-4 w-4" /> Novo Banner
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
            <table className="min-w-full text-left text-xs text-zinc-500 dark:text-zinc-400">
              <thead className="bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Visualização</th>
                  <th className="px-6 py-4">Anunciante</th>
                  <th className="px-6 py-4">Posição</th>
                  <th className="px-6 py-4">Início</th>
                  <th className="px-6 py-4">Fim</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850">
                {ads.map((item) => (
                  <tr key={item.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-950/30">
                    <td className="px-6 py-4">
                      <img 
                        src={item.banner ? (item.banner.startsWith('http') ? item.banner : (item.banner.startsWith('/uploads/') ? `${API_BASE_URL}${item.banner}` : item.banner)) : ''} 
                        className="w-16 h-8 object-cover rounded-lg border border-zinc-100 dark:border-zinc-800" 
                      />
                    </td>
                    <td className="px-6 py-4 font-bold text-zinc-900 dark:text-white">{item.empresa}</td>
                    <td className="px-6 py-4 uppercase font-bold text-blue-600">{item.posicao}</td>
                    <td className="px-6 py-4">{item.data_inicio ? new Date(item.data_inicio).toLocaleDateString('pt-BR') : 'Imediato'}</td>
                    <td className="px-6 py-4">{item.data_fim ? new Date(item.data_fim).toLocaleDateString('pt-BR') : 'Indeterminado'}</td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => handleAdToggle(item.id)}
                        className={`flex items-center gap-1 font-bold ${
                          item.ativo ? 'text-emerald-600' : 'text-zinc-400'
                        }`}
                      >
                        {item.ativo ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                        {item.ativo ? 'Ativo' : 'Pausado'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button onClick={() => openAdEdit(item)} className="p-1.5 hover:text-blue-600 transition-colors">
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleAdDelete(item.id)} className="p-1.5 hover:text-rose-600 transition-colors">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ABA USUÁRIOS */}
      {activeTab === 'users' && session.role === 'admin' && (
        <div className="flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Controle de Acesso da Equipe</h3>
            <button 
              onClick={openUserCreate}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all"
            >
              <UserPlus className="h-4 w-4" /> Novo Colaborador
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
            <table className="min-w-full text-left text-xs text-zinc-500 dark:text-zinc-400">
              <thead className="bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Nome</th>
                  <th className="px-6 py-4">E-mail</th>
                  <th className="px-6 py-4">Role (Nível)</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850">
                {users.map((item) => (
                  <tr key={item.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-950/30">
                    <td className="px-6 py-4 font-bold text-zinc-900 dark:text-white">{item.nome}</td>
                    <td className="px-6 py-4">{item.email}</td>
                    <td className="px-6 py-4 font-bold uppercase text-blue-600">{item.role}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 font-bold ${
                        item.ativo ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        {item.ativo ? 'Ativo' : 'Desativado'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button onClick={() => openUserEdit(item)} className="p-1.5 hover:text-blue-600 transition-colors">
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleUserDeactivate(item.id)} 
                        disabled={item.id === session.id} // Não deixa auto-desativar
                        className="p-1.5 hover:text-rose-600 disabled:opacity-40 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL NOTÍCIA (CRIAR / EDITAR) */}
      {newsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-3xl rounded-3xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 md:p-8 max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col gap-5">
            <div className="flex justify-between items-center border-b pb-3 border-zinc-100 dark:border-zinc-800">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                {editingNews ? 'Editar Notícia' : 'Criar Nova Notícia'}
              </h2>
              <button onClick={() => setNewsModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200">
                <XCircle className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleNewsSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Título */}
                <div className="md:col-span-2 flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Título Principal</label>
                  <input 
                    type="text" 
                    required
                    value={newsForm.titulo}
                    onChange={(e) => setNewsForm(prev => ({ ...prev, titulo: e.target.value }))}
                    placeholder="Escreva um título chamativo..."
                    className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>

                {/* Subtítulo */}
                <div className="md:col-span-2 flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Subtítulo (Linha de Apoio)</label>
                  <input 
                    type="text"
                    value={newsForm.subtitulo}
                    onChange={(e) => setNewsForm(prev => ({ ...prev, subtitulo: e.target.value }))}
                    placeholder="Um breve resumo para apoiar o título..."
                    className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>

                {/* Categoria */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Categoria</label>
                  <select
                    value={newsForm.categoria_id}
                    onChange={(e) => setNewsForm(prev => ({ ...prev, categoria_id: e.target.value }))}
                    className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.nome}</option>
                    ))}
                  </select>
                </div>

                {/* URL do Vídeo (Opcional) */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide flex items-center gap-1">
                    <Film className="h-3.5 w-3.5" /> Link do Vídeo (YouTube / Vimeo)
                  </label>
                  <input 
                    type="text"
                    value={newsForm.video_url}
                    onChange={(e) => setNewsForm(prev => ({ ...prev, video_url: e.target.value }))}
                    placeholder="Ex: https://www.youtube.com/watch?v=..."
                    className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>

                {/* Upload Imagem de Capa */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Imagem de Capa</label>
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      value={newsForm.imagem_capa}
                      onChange={(e) => setNewsForm(prev => ({ ...prev, imagem_capa: e.target.value }))}
                      placeholder="Caminho ou URL da imagem..."
                      className="flex-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    />
                    <label className="flex items-center justify-center p-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white cursor-pointer transition-colors w-12">
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={(e) => handleFileUpload(e, 'imagem_capa')} 
                        disabled={uploadingField !== null}
                      />
                      <Upload className="h-4.5 w-4.5" />
                    </label>
                  </div>
                </div>

                {/* Upload Áudio (Opcional) */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide flex items-center gap-1">
                    <Volume2 className="h-3.5 w-3.5" /> Podcast / Áudio
                  </label>
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      value={newsForm.audio_url}
                      onChange={(e) => setNewsForm(prev => ({ ...prev, audio_url: e.target.value }))}
                      placeholder="Caminho ou URL do áudio..."
                      className="flex-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    />
                    <label className="flex items-center justify-center p-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white cursor-pointer transition-colors w-12">
                      <input 
                        type="file" 
                        accept="audio/*" 
                        className="hidden" 
                        onChange={(e) => handleFileUpload(e, 'audio_url')} 
                        disabled={uploadingField !== null}
                      />
                      <Upload className="h-4.5 w-4.5" />
                    </label>
                  </div>
                </div>
              </div>

              {/* Conteúdo Principal (Rich Text Textarea) */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Conteúdo da Notícia</label>
                <textarea
                  required
                  rows={8}
                  value={newsForm.conteudo}
                  onChange={(e) => setNewsForm(prev => ({ ...prev, conteudo: e.target.value }))}
                  placeholder="Escreva a notícia em detalhes. Quebre em parágrafos..."
                  className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none leading-relaxed font-sans"
                />
              </div>

              {/* Publicado Checkbox */}
              {session.role !== 'redator' && (
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="checkbox"
                    id="publicado"
                    checked={newsForm.publicado}
                    onChange={(e) => setNewsForm(prev => ({ ...prev, publicado: e.target.checked }))}
                    className="h-4 w-4 rounded text-blue-600 border-zinc-300 focus:ring-blue-550"
                  />
                  <label htmlFor="publicado" className="text-xs font-bold text-zinc-700 dark:text-zinc-300 cursor-pointer">
                    Publicar imediatamente (Visível no Portal Público)
                  </label>
                </div>
              )}

              {/* Botões do Formulário */}
              <div className="flex items-center justify-end gap-3 border-t pt-4 border-zinc-100 dark:border-zinc-800 mt-4">
                <button
                  type="button"
                  onClick={() => setNewsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-150 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-xs font-bold transition-all text-zinc-700 dark:text-zinc-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={uploadingField !== null}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all disabled:opacity-50"
                >
                  {editingNews ? 'Salvar Alterações' : 'Salvar Notícia'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PUBLICIDADE (CRIAR / EDITAR) */}
      {adModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-3xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 md:p-8 shadow-2xl flex flex-col gap-5">
            <div className="flex justify-between items-center border-b pb-3 border-zinc-100 dark:border-zinc-800">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white font-black">
                {editingAd ? 'Editar Banner' : 'Novo Banner'}
              </h2>
              <button onClick={() => setAdModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200">
                <XCircle className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleAdSubmit} className="flex flex-col gap-4">
              {/* Anunciante */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Empresa Patrocinadora</label>
                <input 
                  type="text" 
                  required
                  value={adForm.empresa}
                  onChange={(e) => setAdForm(prev => ({ ...prev, empresa: e.target.value }))}
                  placeholder="Nome comercial do anunciante..."
                  className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-2 text-sm focus:border-blue-500"
                />
              </div>

              {/* Upload Banner */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Imagem do Banner</label>
                <div className="flex gap-2">
                  <input 
                    type="text"
                    required
                    value={adForm.banner}
                    onChange={(e) => setAdForm(prev => ({ ...prev, banner: e.target.value }))}
                    placeholder="URL ou caminho da imagem..."
                    className="flex-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-2 text-sm focus:border-blue-500"
                  />
                  <label className="flex items-center justify-center p-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white cursor-pointer w-12">
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={(e) => handleFileUpload(e, 'banner')} 
                      disabled={uploadingField !== null}
                    />
                    <Upload className="h-4.5 w-4.5" />
                  </label>
                </div>
              </div>

              {/* Link de Destino */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Link de Destino ao Clicar (Opcional)</label>
                <input 
                  type="url"
                  value={adForm.link}
                  onChange={(e) => setAdForm(prev => ({ ...prev, link: e.target.value }))}
                  placeholder="Ex: https://anunciante.com.br"
                  className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-2 text-sm focus:border-blue-500"
                />
              </div>

              {/* Valor do Investimento */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Valor do Investimento do Patrocinador (R$)</label>
                <input 
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={adForm.preco}
                  onChange={(e) => setAdForm(prev => ({ ...prev, preco: e.target.value }))}
                  placeholder="Ex: 1500.00"
                  className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-2 text-sm focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Posição */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Posição do Banner</label>
                  <select
                    value={adForm.posicao}
                    onChange={(e) => setAdForm(prev => ({ ...prev, posicao: e.target.value as any }))}
                    className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-2 text-sm focus:border-blue-500"
                  >
                    <option value="topo">Topo (Horizontal)</option>
                    <option value="lateral">Lateral (Vertical)</option>
                    <option value="meio">Meio (Corporativo)</option>
                    <option value="rodape">Rodapé (Largo)</option>
                  </select>
                </div>

                {/* Data Início */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Data de Início</label>
                  <input
                    type="datetime-local"
                    value={adForm.data_inicio}
                    onChange={(e) => setAdForm(prev => ({ ...prev, data_inicio: e.target.value }))}
                    className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-1.5 text-xs focus:border-blue-500"
                  />
                </div>

                {/* Data Fim */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Data de Término</label>
                  <input
                    type="datetime-local"
                    value={adForm.data_fim}
                    onChange={(e) => setAdForm(prev => ({ ...prev, data_fim: e.target.value }))}
                    className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-1.5 text-xs focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Botões */}
              <div className="flex items-center justify-end gap-3 border-t pt-4 border-zinc-100 dark:border-zinc-800 mt-4">
                <button
                  type="button"
                  onClick={() => setAdModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-150 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-xs font-bold text-zinc-700 dark:text-zinc-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={uploadingField !== null}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold disabled:opacity-50"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL USUÁRIO (CRIAR / EDITAR) */}
      {userModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 md:p-8 shadow-2xl flex flex-col gap-5">
            <div className="flex justify-between items-center border-b pb-3 border-zinc-100 dark:border-zinc-800">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white font-black">
                {editingUser ? 'Editar Perfil Colaborador' : 'Novo Colaborador'}
              </h2>
              <button onClick={() => setUserModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200">
                <XCircle className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleUserSubmit} className="flex flex-col gap-4">
              {/* Nome */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Nome Completo</label>
                <input 
                  type="text" 
                  required
                  value={userForm.nome}
                  onChange={(e) => setUserForm(prev => ({ ...prev, nome: e.target.value }))}
                  placeholder="Nome do redator ou admin..."
                  className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-2 text-sm focus:border-blue-500"
                />
              </div>

              {/* E-mail */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">E-mail Corporativo</label>
                <input 
                  type="email" 
                  required
                  value={userForm.email}
                  onChange={(e) => setUserForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="redator@guanhaesnoticias.com.br"
                  className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-2 text-sm focus:border-blue-500"
                />
              </div>

              {/* Senha */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">
                  {editingUser ? 'Senha (Deixe em branco para manter a atual)' : 'Senha de Acesso'}
                </label>
                <input 
                  type="password" 
                  required={!editingUser}
                  value={userForm.senha}
                  onChange={(e) => setUserForm(prev => ({ ...prev, senha: e.target.value }))}
                  placeholder="Senha forte..."
                  className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-2 text-sm focus:border-blue-500"
                />
              </div>

              {/* Nível de Acesso (Role) */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Nível de Acesso (Role)</label>
                <select
                  value={userForm.role}
                  onChange={(e) => setUserForm(prev => ({ ...prev, role: e.target.value as any }))}
                  className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-2 text-sm focus:border-blue-500"
                >
                  <option value="redator">Redator (Escreve notícias)</option>
                  <option value="editor">Editor (Escreve, edita e publica anúncios/notícias)</option>
                  <option value="admin">Administrador (Controle completo do portal)</option>
                </select>
              </div>

              {/* Botões */}
              <div className="flex items-center justify-end gap-3 border-t pt-4 border-zinc-100 dark:border-zinc-800 mt-4">
                <button
                  type="button"
                  onClick={() => setUserModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-150 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950 text-xs font-bold text-zinc-700 dark:text-zinc-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                >
                  {editingUser ? 'Salvar Alterações' : 'Cadastrar Membro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
