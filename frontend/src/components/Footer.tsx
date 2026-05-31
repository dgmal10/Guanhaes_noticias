import React from 'react';
import Link from 'next/link';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-zinc-950 text-zinc-400 border-t border-zinc-900 mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Logo e Descrição */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="rounded-lg bg-blue-600 px-2.5 py-1 text-white font-extrabold text-md tracking-tighter">
                GN
              </div>
              <span className="font-extrabold text-md tracking-tight text-white">
                Guanhães <span className="text-blue-500">Notícias</span>
              </span>
            </Link>
            <p className="text-xs text-zinc-500 max-w-xs leading-relaxed">
              O maior portal de informações de Guanhães e região. Notícias locais, esportes, economia, utilidade pública e cobertura de eventos regionais em tempo real.
            </p>
          </div>

          {/* Categorias Principais */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-widest">Editorias</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <Link href="/" className="hover:text-blue-500 transition-colors">Cidades</Link>
              <Link href="/" className="hover:text-blue-500 transition-colors">Minas Gerais</Link>
              <Link href="/" className="hover:text-blue-500 transition-colors">Economia</Link>
              <Link href="/" className="hover:text-blue-500 transition-colors">Esportes</Link>
              <Link href="/" className="hover:text-blue-500 transition-colors">Tecnologia</Link>
              <Link href="/" className="hover:text-blue-500 transition-colors">Entretenimento</Link>
            </div>
          </div>

          {/* Contato e Social */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-widest">Contato</h4>
            <ul className="space-y-1.5 text-xs text-zinc-500">
              <li>Email: contato@guanhaesnoticias.com.br</li>
              <li>Telefone: (33) 3421-XXXX</li>
              <li>Guanhães, Minas Gerais, Brasil</li>
            </ul>
          </div>
        </div>

        {/* Linha de rodapé final */}
        <div className="mt-12 border-t border-zinc-900 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[10px] text-zinc-600">
            &copy; {currentYear} Guanhães Notícias. Todos os direitos reservados.
          </p>
          <div className="flex gap-4 text-[10px] text-zinc-600">
            <Link href="/politica-de-privacidade" className="hover:text-zinc-400 transition-colors">Política de Privacidade</Link>
            <span>•</span>
            <Link href="/" className="hover:text-zinc-400 transition-colors">Termos de Uso</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
