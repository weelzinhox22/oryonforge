'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, List, User, Info, Plus } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function Navigation() {
  const pathname = usePathname();
  const supabase = createClient();
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const navItems = [
    { href: '/', icon: Home, label: 'Home' },
    { href: '/feed', icon: List, label: 'Feed' },
    { href: '/perfil', icon: User, label: 'Perfil' },
    { href: '/regras', icon: Info, label: 'Regras' },
  ];

  // Do not show navigation on auth, registration or when not logged in on home
  const isAuthPage = pathname === '/signup' || pathname === '/login' || pathname === '/registro' || pathname === '/termos';
  const isLandingPage = pathname === '/' && !session;

  if (loading || isAuthPage || isLandingPage) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-black/95 backdrop-blur-md border-t border-[#1E1E2A] pb-safe">
      <div className="flex justify-around items-center px-2 py-3">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 w-16 transition-colors ${
                isActive ? 'text-[#cccc00]' : 'text-[#606070] hover:text-[#A0A0B8]'
              }`}
            >
              <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-bold">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
