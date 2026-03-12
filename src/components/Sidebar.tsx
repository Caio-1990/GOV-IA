"use client";

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Bot, 
  LogOut,
  Shield,
  Settings,
  ShieldCheck,
  FileKey2,
  Headphones
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { isSuporteUser } from '@/lib/interno';

const Sidebar = () => {
  const { profile, signOut } = useAuth();
  const location = useLocation();

  // Suporte (chamado.gov_ia): só vê Chamados
  const isSuporte = isSuporteUser(profile?.email) && profile?.perfil === 'admin';
  const menuItems = isSuporte
    ? [{ icon: Headphones, label: 'Chamados', path: '/interno/chamados' }]
    : (() => {
        const canSeeDashboard = profile?.perfil === 'admin' || profile?.acesso_dashboard === true;
        const baseItems = [
          ...(canSeeDashboard ? [{ icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' }] : []),
          { icon: Bot, label: 'Assistentes', path: '/assistentes' },
          { icon: FileKey2, label: 'Privacidade', path: '/privacidade' },
          { icon: Headphones, label: 'Suporte', path: '/suporte' },
        ];
        const adminItems =
          profile?.perfil === 'admin'
            ? [
                { icon: ShieldCheck, label: 'Admin', path: '/admin' },
                { icon: Settings, label: 'Configurações', path: '/configuracoes' },
              ]
            : [];
        return [...baseItems, ...adminItems];
      })();

  return (
    <aside className="w-64 shrink-0 bg-[#0B1221] border-r border-[#2D6A4F]/30 flex flex-col h-screen sticky top-0">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#1B4332] border border-[#D4A017] flex items-center justify-center">
          <Shield className="w-5 h-5 text-[#D4A017]" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-[#F8F9FA] leading-tight">Gov IA</h1>
          <p className="text-xs text-[#F8F9FA]/40">{isSuporte ? 'Chamados' : 'Painel interno'}</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-2">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                isActive 
                  ? "bg-[#1B4332] text-[#F8F9FA] border border-[#2D6A4F]/40 shadow-lg" 
                  : "text-[#F8F9FA]/60 hover:bg-[#1A2F5A]/30 hover:text-[#F8F9FA]"
              )}
            >
              <item.icon className={cn("w-5 h-5", isActive ? "text-[#D4A017]" : "group-hover:text-[#D4A017]")} />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#2D6A4F]/20">
        <div className="bg-[#1A2F5A]/20 rounded-2xl p-4 mb-4">
          <p className="text-[10px] uppercase tracking-widest text-[#F8F9FA]/40 mb-1">Usuário</p>
          <p className="text-sm font-bold text-[#F8F9FA] truncate">{profile?.nome}</p>
          <p className="text-[11px] text-[#D4A017] capitalize">{isSuporte ? 'suporte' : profile?.perfil}</p>
        </div>
        <button
          onClick={signOut}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sair</span>
        </button>
        <p className="mt-3 text-center flex flex-wrap justify-center gap-x-2 gap-y-1">
          <Link to="/termos-de-uso" className="text-[10px] text-[#F8F9FA]/40 hover:text-[#D4A017] transition-colors">
            Termos de Uso
          </Link>
          <span className="text-[#F8F9FA]/30">•</span>
          <Link to="/politica-privacidade" className="text-[10px] text-[#F8F9FA]/40 hover:text-[#D4A017] transition-colors">
            Política de Privacidade
          </Link>
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;