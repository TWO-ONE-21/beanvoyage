'use client';

import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      localStorage.clear();
      router.push('/');
    } catch (error) {
      console.error('Logout Failed', error);
      router.push('/');
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="bv-btn-outline px-4 py-2 rounded-[4px] text-xs font-semibold uppercase tracking-[0.12em]"
      title="Keluar dari akun"
    >
      <LogOut className="w-3.5 h-3.5" />
      <span>Keluar</span>
    </button>
  );
}
