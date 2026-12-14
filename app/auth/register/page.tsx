import type { Metadata } from 'next';
import RegisterClient from '@/components/RegisterClient';

export const metadata: Metadata = {
  title: 'Daftar Akun Pelanggan',
  description:
    'Buat akun pelanggan BeanVoyage untuk menyimpan profil preferensi rasa dan memulai langganan kopi spesialti Nusantara.',
};

export default function RegisterPage() {
  return <RegisterClient />;
}
