import type { Metadata } from 'next';
import ApiDocsClient from '@/components/ApiDocsClient';

export const metadata: Metadata = {
  title: 'Dokumentasi RESTful API',
  description:
    'Konsol interaktif dokumentasi RESTful API BeanVoyage untuk modul Produk Kopi, E-CRM Pelanggan, Payment Gateway Midtrans/QRIS, dan Logistik Biteship.',
};

export default function ApiDocsPage() {
  return <ApiDocsClient />;
}
