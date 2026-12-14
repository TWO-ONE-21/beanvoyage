import type { Metadata } from 'next';
import LoginClient from '@/components/LoginClient';

export const metadata: Metadata = {
  title: 'Masuk Akun Pelanggan',
  description:
    'Masuk ke akun BeanVoyage Anda untuk mengakses rekomendasi profil kopi, histori pesanan, dan pelacakan pengiriman.',
};

export default function LoginPage() {
  return <LoginClient />;
}
