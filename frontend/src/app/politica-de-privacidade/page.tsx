'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Shield, CheckCircle2, Lock, Eye, Mail } from 'lucide-react';

export default function PoliticaPrivacidadePage() {
  const currentYear = new Date().getFullYear();

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto py-4">
      {/* Breadcrumb e Voltar */}
      <div className="flex items-center justify-between text-xs text-zinc-500">
        <div className="flex items-center gap-2">
          <Link href="/" className="hover:text-blue-600 font-semibold transition-colors">Início</Link>
          <span>/</span>
          <span className="text-zinc-400">Política de Privacidade</span>
        </div>
        <Link href="/" className="flex items-center gap-1.5 font-bold text-blue-600 hover:text-blue-700 transition-colors">
          <ArrowLeft className="h-3.5 w-3.5" /> Voltar para o portal
        </Link>
      </div>

      {/* Artigo da Política */}
      <article className="rounded-3xl border border-zinc-100 dark:border-zinc-800/80 bg-white dark:bg-zinc-900 p-6 md:p-10 shadow-sm flex flex-col gap-8">
        
        {/* Cabeçalho */}
        <div className="flex flex-col gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-6">
          <div className="flex items-center gap-2 text-blue-600">
            <Shield className="h-8 w-8 text-blue-500" />
            <h1 className="text-2xl md:text-4xl font-extrabold text-zinc-955 dark:text-white leading-tight">
              Política de Privacidade
            </h1>
          </div>
          <p className="text-xs text-zinc-400 dark:text-zinc-500">
            Última atualização: {new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
          </p>
          <p className="text-sm md:text-base text-zinc-650 dark:text-zinc-300 leading-relaxed">
            Bem-vindo ao portal <strong>Guanhães Notícias</strong>. A sua privacidade e a transparência no tratamento de dados são fundamentais para nós. Esta política descreve como as suas informações são coletadas, utilizadas e protegidas de acordo com a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018).
          </p>
        </div>

        {/* Corpo do Documento */}
        <div className="text-zinc-800 dark:text-zinc-100 text-sm md:text-base leading-relaxed flex flex-col gap-8">
          
          {/* Seção 1 */}
          <section className="flex flex-col gap-3">
            <h2 className="text-lg md:text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-blue-600 shrink-0" />
              1. Coleta de Informações
            </h2>
            <p>
              Durante a sua navegação no Guanhães Notícias, coletamos apenas dados necessários para o correto funcionamento do site, melhoria da performance e compilação de métricas gerais:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-1">
              <li>
                <strong>Estatísticas de Acesso (Analytics)</strong>: Registramos de forma anônima a contagem diária de visitas ao portal para alimentar nosso painel administrativo. Não vinculamos o seu endereço IP ou informações pessoais aos acessos.
              </li>
              <li>
                <strong>Cliques em Anúncios</strong>: Quando você clica em um banner patrocinado no site, registramos o clique para calcular o CTR (taxa de conversão) e métricas comerciais. Essa contagem é totalmente estatística e não identifica o usuário.
              </li>
              <li>
                <strong>Preferências Visuais (Cookies e Local Storage)</strong>: Usamos o armazenamento local do seu navegador para guardar suas preferências, como a escolha entre o Modo Claro ou Modo Escuro do portal.
              </li>
              <li>
                <strong>Sessão Administrativa</strong>: Para os colaboradores e administradores que realizam login no painel de redação, armazenamos tokens de acesso protegidos localmente para garantir a segurança da sessão e impedir acessos não autorizados.
              </li>
            </ul>
          </section>

          {/* Seção 2 */}
          <section className="flex flex-col gap-3">
            <h2 className="text-lg md:text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <Eye className="h-5 w-5 text-blue-600 shrink-0" />
              2. Como Usamos as Informações
            </h2>
            <p>
              As informações coletadas no portal destinam-se exclusivamente às seguintes finalidades:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-1">
              <li>Exibir notícias, previsões meteorológicas e cotações financeiras atualizadas.</li>
              <li>Apresentar anúncios patrocinados relevantes da nossa região.</li>
              <li>Compilar métricas agregadas de acessos e desempenho de campanhas no painel administrativo.</li>
              <li>Garantir a integridade, segurança cibernética e estabilidade técnica da plataforma.</li>
            </ul>
          </section>

          {/* Seção 3 */}
          <section className="flex flex-col gap-3">
            <h2 className="text-lg md:text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <Lock className="h-5 w-5 text-blue-600 shrink-0" />
              3. Segurança e Proteção dos Dados
            </h2>
            <p>
              Empregamos rígidos padrões de segurança cibernética para manter suas informações seguras:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-1">
              <li>
                <strong>Criptografia JWT</strong>: Todas as sessões administrativas são autenticadas por chaves criptográficas de 64 caracteres.
              </li>
              <li>
                <strong>Limitação de Requisições (Rate Limiting)</strong>: O site conta com defesas automáticas que limitam acessos suspeitos ou repetitivos para mitigar ataques.
              </li>
              <li>
                <strong>Segurança de Tráfego</strong>: O site é compatível com conexões seguras HTTPS e cabeçalhos HTTP avançados de proteção (Helmet).
              </li>
            </ul>
          </section>

          {/* Seção 4 */}
          <section className="flex flex-col gap-3 border-t border-zinc-100 dark:border-zinc-800 pt-6">
            <h2 className="text-lg md:text-xl font-bold text-zinc-900 dark:text-white">
              4. Direitos dos Titulares de Dados (LGPD)
            </h2>
            <p>
              De acordo com a Lei Geral de Proteção de Dados (LGPD), você, como leitor, tem total direito de saber quais dados estão sendo processados. Como nosso portal não coleta perfis pessoais de leitura nem e-mails dos leitores gerais para navegação ordinária, não armazenamos dados de caráter identificável a seu respeito que necessitem de correção ou exclusão física.
            </p>
            <p>
              Caso possua dúvidas ou precise formalizar qualquer requisição referente aos seus direitos de privacidade, entre em contato através dos nossos canais listados abaixo.
            </p>
          </section>

          {/* Seção 5 */}
          <section className="flex flex-col gap-3 bg-zinc-50 dark:bg-zinc-950 p-4 md:p-6 rounded-2xl border border-zinc-100 dark:border-zinc-850">
            <h3 className="font-bold text-zinc-900 dark:text-white flex items-center gap-2 text-sm md:text-base">
              <Mail className="h-5 w-5 text-blue-500" />
              Contato DPO / Dúvidas sobre Privacidade
            </h3>
            <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400">
              Para esclarecer dúvidas sobre esta Política de Privacidade ou sobre o tratamento de seus dados pessoais, você pode enviar um e-mail para o nosso Encarregado de Proteção de Dados (DPO):
            </p>
            <p className="text-xs md:text-sm font-bold text-blue-600 dark:text-blue-400 mt-1">
              E-mail: privacidade@guanhaesnoticias.com.br
            </p>
          </section>

        </div>

      </article>

      {/* Rodapé Interno da Página */}
      <div className="text-center text-[10px] text-zinc-400 dark:text-zinc-500 py-4">
        <p>&copy; {currentYear} Guanhães Notícias. Em conformidade com a LGPD Brasileira.</p>
      </div>
    </div>
  );
}
