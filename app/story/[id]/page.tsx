'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Mountain, Calendar } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { apiFetch } from '@/lib/apiClient';
import type { CoffeeProduct } from '@/lib/matchingEngine';

import { STORY_DATA } from '@/lib/storyData';

export default function StoryPage() {
    const params = useParams();
    const [coffeeData, setCoffeeData] = useState<CoffeeProduct | null>(null);
    const [loading, setLoading] = useState(true);
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    const id = params?.id as string;
    const story = STORY_DATA[id]; // Ambil data cerita berdasarkan ID

    useEffect(() => {
        const fetchData = async () => {
            if (!id) return;

            // Cek status login
            const { data: { user } } = await supabase.auth.getUser();
            if (user) setIsLoggedIn(true);

            // Ambil detail kopi melalui RESTful API /api/products/[id]
            try {
                const res = await apiFetch<CoffeeProduct>(`/api/products/${encodeURIComponent(id)}`);
                if (res.data) {
                    setCoffeeData(res.data);
                }
            } catch {
                const fallbackStory = STORY_DATA[id];
                if (fallbackStory) {
                    setCoffeeData({
                        coffee_id: id,
                        nama_origin: fallbackStory.region.split(',')[0],
                        jumlah_stok_kg: 25,
                        metadata_rasa_kopi: [{
                            level_acidity: 3,
                            level_body: 3,
                            tasting_notes: 'Rich, Authentic, Unexplored'
                        }]
                    });
                }
            }
            setLoading(false);
        };

        fetchData();
    }, [id]);

    if (loading) return <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-[#D4AF37] tracking-widest text-xs">MEMUAT CERITA...</div>;

    if (!story || !coffeeData) return (
        <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center text-white">
            <h1 className="font-serif text-3xl mb-4">Cerita Tidak Ditemukan</h1>
            <p className="text-gray-500 mb-8">Kisah untuk kopi ini belum tertulis dalam arsip kami.</p>
            <Link href="/catalog" className="text-[#D4AF37] border-b border-[#D4AF37] pb-1 hover:text-white transition">Kembali ke Katalog</Link>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-[#D4AF37] selection:text-black">

            {/* HERO SECTION */}
            <div className="relative h-[70vh] w-full overflow-hidden">
                <div className="absolute inset-0 bg-black/40 z-10"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent z-10"></div>

                {/* Background Image */}
                {/* Background Image - BARU */}
                <div className="absolute inset-0">
                    <Image
                        src={story.img}
                        alt={coffeeData.nama_origin}
                        fill
                        className="object-cover transition-transform duration-1000 hover:scale-105"
                        priority
                    />
                </div>

                {/* Hero Text */}
                <div className="absolute bottom-0 left-0 w-full p-8 md:p-20 z-20">
                    <Link href={isLoggedIn ? "/dashboard" : "/catalog"} className="inline-flex items-center gap-2 text-white/70 hover:text-[#D4AF37] mb-6 transition-colors text-xs tracking-widest uppercase">
                        <ArrowLeft size={14} /> Kembali ke {isLoggedIn ? 'Dashboard' : 'Katalog'}
                    </Link>
                    <h1 className="font-serif text-5xl md:text-7xl text-[#D4AF37] mb-4 drop-shadow-lg">
                        Jiwa dari {coffeeData.nama_origin}
                    </h1>
                    <p className="text-xl md:text-2xl text-gray-200 font-serif italic opacity-90 max-w-2xl">
                        &quot;Sebuah perjalanan dari tanah vulkanik {story.region} ke cangkir Anda.&quot;
                    </p>
                </div>
            </div>

            {/* CONTENT GRID */}
            <div className="max-w-5xl mx-auto px-6 py-16 -mt-20 relative z-30">

                {/* Info Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
                    <div className="bg-[#111] border border-gray-800 p-6 text-center rounded-sm hover:border-[#D4AF37]/50 transition-colors">
                        <Mountain className="w-6 h-6 text-[#D4AF37] mx-auto mb-3" />
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">WILAYAH & KETINGGIAN</p>
                        <p className="font-serif text-xl text-white">{story.region}</p>
                        <p className="text-sm text-gray-400">{story.altitude}</p>
                    </div>
                    <div className="bg-[#111] border border-gray-800 p-6 text-center rounded-sm hover:border-[#D4AF37]/50 transition-colors">
                        <div className="w-6 h-6 mx-auto mb-3 flex items-center justify-center border border-[#D4AF37] rounded-full text-[#D4AF37] text-xs font-serif">P</div>
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">PROSES</p>
                        <p className="font-serif text-xl text-white">{story.process}</p>
                        <p className="text-sm text-gray-400">Pascapanen Khas</p>
                    </div>
                    <div className="bg-[#111] border border-gray-800 p-6 text-center rounded-sm hover:border-[#D4AF37]/50 transition-colors">
                        <Calendar className="w-6 h-6 text-[#D4AF37] mx-auto mb-3" />
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">MUSIM PANEN</p>
                        <p className="font-serif text-xl text-white">{story.harvest}</p>
                        <p className="text-sm text-gray-400">Musim Terkini</p>
                    </div>
                </div>

                {/* NARRATIVE & STATS */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-16">

                    {/* Left: The Story */}
                    <div className="md:col-span-7">
                        <span className="text-[#D4AF37] text-xs font-bold tracking-[0.2em] uppercase mb-6 block flex items-center gap-2">
                            <span className="w-8 h-[1px] bg-[#D4AF37]"></span> PERJALANAN
                        </span>

                        <div className="prose prose-invert prose-lg text-gray-300 font-serif leading-loose">
                            <p>
                                {/* DROP CAP FIX: Leading tight & Margin Top */}
                                <span className="float-left text-7xl font-serif text-[#D4AF37] mr-4 leading-[0.75] mt-2">
                                    {story.story.charAt(0)}
                                </span>
                                {story.story.slice(1)}
                            </p>
                            <p className="mt-8 text-base font-sans text-gray-400">
                                Dibudidayakan oleh <span className="text-white font-bold">{story.farmer}</span>, koleksi ini dipilih karena karakternya yang luar biasa. Biji kopi dipetik dengan tangan pada puncak kematangannya, memastikan bahwa hanya ceri terbaik yang sampai ke stasiun pemrosesan. Ini adalah sebuah mahakarya cinta, membutuhkan kesabaran dan pemahaman mendalam tentang alam.
                            </p>
                        </div>
                    </div>

                    {/* Right: Technical Profile */}
                    <div className="md:col-span-5 space-y-12">
                        <div>
                            <h3 className="font-serif text-xl text-[#D4AF37] mb-8 uppercase tracking-widest text-sm">Profil Rasa</h3>

                            {/* Acidity Bar */}
                            <div className="mb-6">
                                <div className="flex justify-between text-xs text-gray-500 mb-2 uppercase tracking-wide">
                                    <span>Keasaman</span>
                                    <span>{coffeeData.metadata_rasa_kopi[0].level_acidity}/5</span>
                                </div>
                                <div className="h-1 w-full bg-gray-800 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-[#D4AF37]"
                                        style={{ width: `${(coffeeData.metadata_rasa_kopi[0].level_acidity / 5) * 100}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* Body Bar */}
                            <div className="mb-8">
                                <div className="flex justify-between text-xs text-gray-500 mb-2 uppercase tracking-wide">
                                    <span>Kekentalan</span>
                                    <span>{coffeeData.metadata_rasa_kopi[0].level_body}/5</span>
                                </div>
                                <div className="h-1 w-full bg-gray-800 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-[#D4AF37]"
                                        style={{ width: `${(coffeeData.metadata_rasa_kopi[0].level_body / 5) * 100}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* Tasting Notes */}
                            <div>
                                <p className="text-xs text-gray-500 mb-4 uppercase tracking-wide">CATATAN RASA</p>
                                <div className="flex flex-wrap gap-2">
                                    {coffeeData.metadata_rasa_kopi[0].tasting_notes.split(',').map((note: string, i: number) => (
                                        <span key={i} className="border border-[#D4AF37] text-[#D4AF37] px-4 py-2 rounded-full text-xs uppercase tracking-wide hover:bg-[#D4AF37] hover:text-black transition-colors cursor-default">
                                            {note.trim()}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="p-6 bg-[#111] border border-gray-800 rounded text-center">
                            <p className="font-serif text-gray-400 italic mb-4">&quot;Cerminan sejati dari tanah kelahirannya.&quot;</p>
                            <Link href={isLoggedIn ? "/dashboard" : "/catalog"} className="bg-[#D4AF37] text-black px-6 py-3 rounded-sm font-bold uppercase text-xs tracking-widest hover:bg-[#b5952f] transition block w-full">
                                KEMBALI KE {isLoggedIn ? 'DASHBOARD' : 'KATALOG'}
                            </Link>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}