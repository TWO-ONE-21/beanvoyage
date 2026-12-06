export const ADMIN_EMAILS = [
  'ardoriandaadmin@beanvoyage.com',
  'admin@admin.com',
  'admin@bean.com',
];

export interface SubscriptionTier {
  tier_id: string;
  nama_tier: string;
  deskripsi: string;
  harga_bulanan: number;
}

export const SUBSCRIPTION_TIERS: Record<string, SubscriptionTier> = {
  'tier-1': {
    tier_id: 'tier-1',
    nama_tier: 'Penjelajah Akhir Pekan',
    deskripsi: '2× 200g Biji Kopi Pilihan, Bulanan',
    harga_bulanan: 189000,
  },
  'tier-2': {
    tier_id: 'tier-2',
    nama_tier: 'Ritual Harian',
    deskripsi: '4× 200g Biji Kopi Premium, Bulanan',
    harga_bulanan: 289000,
  },
  'tier-3': {
    tier_id: 'tier-3',
    nama_tier: 'Circle Kurator',
    deskripsi: 'Seleksi Micro-lot Mingguan + Paket Kawa Daun',
    harga_bulanan: 450000,
  },
};

export function formatRupiah(amount: number): string {
  return `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`;
}
