'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { ADMIN_EMAILS } from '@/lib/constants';
import { apiFetch } from '@/lib/apiClient';

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg(null);

        const cleanEmail = email.trim();

        try {
            // 1. Perform Login
            const { data: { user, session }, error } = await supabase.auth.signInWithPassword({
                email: cleanEmail,
                password,
            });

            if (error) throw error;

            if (user) {
                // 2. Smart Merge via POST /api/crm/smart-merge
                const guestDataStr = localStorage.getItem('guest_preference_data');

                if (guestDataStr) {
                    try {
                        const guestData = JSON.parse(guestDataStr);
                        const mergeRes = await apiFetch<{ merged: boolean; action: string }>(
                            '/api/crm/smart-merge',
                            {
                                method: 'POST',
                                headers: session?.access_token
                                    ? { Authorization: `Bearer ${session.access_token}` }
                                    : undefined,
                                body: JSON.stringify({
                                    email: user.email,
                                    guestPreference: guestData,
                                }),
                            }
                        );

                        if (mergeRes.data?.action === 'updated') {
                            alert("Profil rasa Anda berhasil diperbarui berdasarkan kuis terakhir!");
                        } else if (mergeRes.data?.action === 'inserted') {
                            alert("Profil rasa baru berhasil disimpan!");
                        }

                        localStorage.removeItem('guest_preference_data');
                    } catch (mergeError) {
                        console.error("Smart Merge Error:", mergeError);
                    }
                }
            }

            // 3. Redirect based on Email Role (Daftar admin terpusat di lib/constants.ts)
            // Normalisasi input email agar tidak sensitif huruf besar/kecil
            const userEmail = email.toLowerCase().trim();

            if (ADMIN_EMAILS.includes(userEmail)) {
                console.log("Admin login detected. Redirecting to HQ...");
                router.push('/admin');
            } else {
                console.log("User login detected. Redirecting to Dashboard...");
                router.push('/dashboard');
            }

        } catch (error) {
            setErrorMsg((error as Error).message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#D4AF37] opacity-5 blur-[100px] rounded-full z-0"></div>

            <div className="w-full max-w-md bg-[#1a1a1a] border border-[#D4AF37]/30 p-8 md:p-12 relative z-10 shadow-2xl shadow-black">

                <div className="text-center mb-10">
                    <Link href="/" className="block font-serif text-transparent bg-clip-text bg-gradient-to-br from-[#D4AF37] via-[#F3E5AB] to-[#D4AF37] text-xl tracking-[0.2em] font-bold mb-6 hover:opacity-80 transition drop-shadow-sm">
                        BEANVOYAGE
                    </Link>
                    <h1 className="font-serif text-3xl text-white mb-2 tracking-wide">Welcome Back</h1>
                    <p className="text-gray-500 text-xs font-sans uppercase tracking-widest">
                        Access your coffee journey
                    </p>
                </div>

                {errorMsg && (
                    <div className="mb-6 p-4 bg-red-900/20 border border-red-900/50 text-red-400 text-xs font-sans text-center">
                        {errorMsg}
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="block text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-2">Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full bg-[#0a0a0a] border border-[#333] p-4 text-[#D4AF37] focus:border-[#D4AF37] outline-none transition-colors text-sm"
                            placeholder="Enter your email"
                        />
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className="block text-gray-500 text-[10px] font-bold uppercase tracking-widest">Password</label>
                        </div>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full bg-[#0a0a0a] border border-[#333] p-4 text-[#D4AF37] focus:border-[#D4AF37] outline-none transition-colors text-sm"
                            placeholder="Enter your password"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gradient-to-b from-[#D4AF37] to-[#AA8C2C] hover:from-[#E5C565] hover:to-[#B5952F] text-black py-4 font-bold uppercase tracking-widest text-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-4 shadow-[0_0_10px_rgba(212,175,55,0.2)]"
                    >
                        {loading ? 'Authenticating...' : 'Sign In'}
                    </button>
                </form>

                <div className="mt-8 text-center">
                    <p className="text-gray-500 text-xs">
                        Don&apos;t have an account?{' '}
                        <Link href="/quiz" className="text-[#D4AF37] hover:underline ml-1">
                            Start Journey
                        </Link>
                    </p>
                </div>

            </div>
        </div>
    );
}