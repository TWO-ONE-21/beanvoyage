'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Coffee } from 'lucide-react';
import { STORY_DATA } from '@/lib/storyData';

export default function CatalogPage() {
    const coffeeIds = Object.keys(STORY_DATA);

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-[#D4AF37] selection:text-black pb-24">
            {/* HER HEADER */}
            <div className="pt-20 pb-12 px-6 max-w-7xl mx-auto text-center border-b border-[#333]">
                <Link href="/" className="inline-flex items-center gap-2 text-white/50 hover:text-[#D4AF37] mb-6 transition-colors text-[10px] tracking-widest uppercase">
                    <ArrowLeft size={12} /> Kembali ke Beranda
                </Link>
                <h1 className="font-serif text-4xl md:text-6xl text-[#D4AF37] mb-4">
                    Katalog BeanVoyage
                </h1>
                <p className="text-gray-400 max-w-2xl mx-auto text-sm">
                    Eksplorasi seluruh koleksi biji kopi nusantara kami. Dari pegunungan Sumatera hingga pedalaman Papua, temukan cerita di setiap cangkir.
                </p>
            </div>

            {/* CATALOG GRID */}
            <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {coffeeIds.map((id) => {
                    const data = STORY_DATA[id];
                    return (
                        <Link href={`/story/${id}`} key={id} className="group block relative overflow-hidden bg-[#111] border border-gray-800 rounded-sm hover:border-[#D4AF37] transition-colors duration-500">
                            {/* Image Container */}
                            <div className="relative h-64 w-full overflow-hidden">
                                <div className="absolute inset-0 bg-black/40 z-10 group-hover:bg-black/10 transition-colors duration-500"></div>
                                <Image
                                    src={data.img}
                                    alt={data.region}
                                    fill
                                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                                />
                                <div className="absolute top-4 right-4 z-20 bg-black/60 border border-[#D4AF37] text-[#D4AF37] text-[10px] uppercase px-3 py-1 tracking-widest rounded-sm backdrop-blur-sm">
                                    {id.toUpperCase()}
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-6">
                                <div className="flex items-center gap-2 text-[10px] text-gray-500 uppercase tracking-widest mb-3">
                                    <Coffee size={12} className="text-[#D4AF37]" /> {data.process}
                                </div>
                                <h3 className="font-serif text-2xl text-white mb-2 group-hover:text-[#D4AF37] transition-colors">
                                    {data.region.split(',')[0]}
                                </h3>
                                <p className="text-gray-400 text-xs mb-4">
                                    Petani: {data.farmer}
                                </p>
                                <div className="text-[10px] text-[#D4AF37] uppercase tracking-widest font-bold flex items-center gap-2">
                                    Baca Cerita Lengkap <span className="group-hover:translate-x-1 transition-transform">→</span>
                                </div>
                            </div>
                        </Link>
                    )
                })}
            </div>
        </div>
    );
}
