'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Coffee, Search } from 'lucide-react';
import { apiFetch } from '@/lib/apiClient';
import type { CoffeeProduct } from '@/lib/matchingEngine';
import { STORY_DATA } from '@/lib/storyData';

const FALLBACK_CATALOG: CoffeeProduct[] = Object.keys(STORY_DATA).map((id) => ({
    coffee_id: id,
    nama_origin: STORY_DATA[id].region.split(',')[0],
    jumlah_stok_kg: 25,
    metadata_rasa_kopi: [{ level_acidity: 3, level_body: 3, tasting_notes: 'Kopi Spesialti Nusantara' }],
    story: STORY_DATA[id],
}));

export default function CatalogPage() {
    const [products, setProducts] = useState<CoffeeProduct[]>(FALLBACK_CATALOG);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [dataSource, setDataSource] = useState('api');

    useEffect(() => {
        const loadProducts = async () => {
            try {
                const res = await apiFetch<CoffeeProduct[]>('/api/products');
                if (res.data && res.data.length > 0) {
                    setProducts(res.data);
                    if (res.meta?.source) setDataSource(String(res.meta.source));
                }
            } catch (err) {
                console.error('Catalog API Error:', err);
            } finally {
                setLoading(false);
            }
        };
        loadProducts();
    }, []);

    const filteredProducts = products.filter((item) => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return true;
        return (
            item.nama_origin.toLowerCase().includes(q) ||
            item.coffee_id.toLowerCase().includes(q) ||
            item.story?.region?.toLowerCase().includes(q) ||
            item.metadata_rasa_kopi?.[0]?.tasting_notes?.toLowerCase().includes(q)
        );
    });

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-[#D4AF37] selection:text-black pb-24">
            {/* HEADER */}
            <div className="pt-20 pb-12 px-6 max-w-7xl mx-auto text-center border-b border-[#333]">
                <Link href="/" className="inline-flex items-center gap-2 text-white/50 hover:text-[#D4AF37] mb-6 transition-colors text-[10px] tracking-widest uppercase">
                    <ArrowLeft size={12} /> Kembali ke Beranda
                </Link>
                <h1 className="font-serif text-4xl md:text-6xl text-[#D4AF37] mb-4">
                    Katalog BeanVoyage
                </h1>
                <p className="text-gray-400 max-w-2xl mx-auto text-sm mb-8">
                    Eksplorasi seluruh koleksi biji kopi nusantara kami. Dari pegunungan Sumatera hingga pedalaman Papua, temukan cerita di setiap cangkir.
                </p>

                <div className="max-w-md mx-auto relative">
                    <Search className="w-4 h-4 text-gray-500 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari origin, wilayah, atau catatan rasa..."
                        className="w-full bg-[#121212] border border-[#333] focus:border-[#D4AF37] rounded-sm pl-11 pr-4 py-3 text-sm text-white outline-none"
                    />
                </div>
                <p className="text-[10px] text-gray-600 uppercase tracking-widest mt-3 font-mono">
                    {loading ? 'Memuat dari GET /api/products...' : `${filteredProducts.length} Origin · Sumber: ${dataSource}`}
                </p>
            </div>

            {/* CATALOG GRID */}
            <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredProducts.map((item) => {
                    const data = item.story || STORY_DATA[item.coffee_id];
                    if (!data) return null;
                    const notes = item.metadata_rasa_kopi?.[0]?.tasting_notes;
                    return (
                        <Link href={`/story/${item.coffee_id}`} key={item.coffee_id} className="group block relative overflow-hidden bg-[#111] border border-gray-800 rounded-sm hover:border-[#D4AF37] transition-colors duration-500">
                            <div className="relative h-64 w-full overflow-hidden">
                                <div className="absolute inset-0 bg-black/40 z-10 group-hover:bg-black/10 transition-colors duration-500"></div>
                                <Image
                                    src={data.img}
                                    alt={data.region}
                                    fill
                                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                                />
                                <div className="absolute top-4 right-4 z-20 bg-black/60 border border-[#D4AF37] text-[#D4AF37] text-[10px] uppercase px-3 py-1 tracking-widest rounded-sm backdrop-blur-sm">
                                    {item.coffee_id.toUpperCase()}
                                </div>
                            </div>

                            <div className="p-6">
                                <div className="flex items-center justify-between gap-2 text-[10px] text-gray-500 uppercase tracking-widest mb-3">
                                    <span className="flex items-center gap-2">
                                        <Coffee size={12} className="text-[#D4AF37]" /> {data.process}
                                    </span>
                                    <span className="text-emerald-400/80 font-mono">Stok: {item.jumlah_stok_kg} kg</span>
                                </div>
                                <h3 className="font-serif text-2xl text-white mb-2 group-hover:text-[#D4AF37] transition-colors">
                                    {item.nama_origin || data.region.split(',')[0]}
                                </h3>
                                <p className="text-gray-400 text-xs mb-2">
                                    Petani: {data.farmer}
                                </p>
                                {notes && (
                                    <p className="text-[#D4AF37]/70 text-xs mb-4 italic">
                                        {notes}
                                    </p>
                                )}
                                <div className="text-[10px] text-[#D4AF37] uppercase tracking-widest font-bold flex items-center gap-2">
                                    Baca Cerita Lengkap <span className="group-hover:translate-x-1 transition-transform">→</span>
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
