'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function CheckoutPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [address, setAddress] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);
    const [paymentMethod, setPaymentMethod] = useState('qris');
    const [shippingMethod, setShippingMethod] = useState('JNE');

    // Load User Data
    useEffect(() => {
        async function loadData() {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push('/auth/register');
                return;
            }
            setUserId(user.id);

            // Fetch Address
            const { data } = await supabase
                .from('User')
                .select('alamat_pengiriman')
                .eq('user_id', user.id)
                .single();

            if (data && data.alamat_pengiriman) {
                setAddress(data.alamat_pengiriman);
            }
            setLoading(false);
        }
        loadData();
    }, [router]);

    const handlePayment = async () => {
        if (!address) {
            alert('Mohon isi alamat pengiriman.');
            return;
        }
        if (!userId) return;

        setIsProcessing(true);

        try {
            // 1. Update User Address
            await supabase
                .from('User')
                .update({ alamat_pengiriman: address })
                .eq('user_id', userId);

            // 2. Insert Status Langganan
            // Calculate Next Billing (30 Days from now)
            const now = new Date();
            const nextBilling = new Date();
            nextBilling.setDate(now.getDate() + 30);

            const { error: subError } = await supabase
                .from('status_langganan')
                .insert({
                    // sub_id: crypto.randomUUID(), // REMOVED: Mobile Fix
                    user_id: userId,
                    tier_id: 'tier-1', // Seeded data
                    status_aktif: 'Active',
                    tanggal_mulai: now.toISOString(),
                    next_billing_date: nextBilling.toISOString()
                });

            if (subError) throw subError;

            // 3. Insert Log Pengiriman (Processing)
            // For this MVP, we pick a dummy coffee_id or just insert 
            // Assuming FK constraint coffee_id exists. Let's try to query one first or handle error.
            // Ideally we get 'Soul Coffee' from matching logic again, but for speed, let's grab the first coffee.
            const { data: coffee } = await supabase.from('stok_kopi').select('coffee_id').limit(1).single();
            const coffeeId = coffee?.coffee_id; // If null, FK might fail if strict.

            if (coffeeId) {
                await supabase.from('log_pengiriman').insert({
                    // delivery_id: crypto.randomUUID(), // REMOVED: Mobile Fix
                    user_id: userId,
                    coffee_id: coffeeId,
                    tanggal_kirim: now.toISOString(), // Assuming dispatch today
                    nomor_resi: 'PROSES-PACKING'
                });
            }

            // 4. Success UI
            alert(`Pembayaran dengan ${paymentMethod.toUpperCase()} berhasil disimulasikan. Pesanan akan dikirim via ${shippingMethod}. Selamat Datang di BeanVoyage! Langganan Anda aktif.`);
            router.push('/dashboard');

        } catch (error) {
            console.error('Payment Error:', error);
            alert('Terjadi kesalahan proses pembayaran: ' + (error as Error).message);
        } finally {
            setIsProcessing(false);
        }
    };

    if (loading) return <div className="min-h-screen bg-[#0a0a0a] text-[#D4AF37] flex items-center justify-center p-10 font-sans tracking-widest text-xs">MEMUAT DETAIL PESANAN...</div>;

    const fakeQrisUrl = "https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=00020101021126670016COM.NOBUBANK.WWW01189360050300000879140214486518174519960303UMI51440014ID.CO.QRIS.WWW0215ID10190000858170303UMI52044812530336054061090005802ID5919BeanVoyage Indonesia6014JAKARTA TIMUR610513360623201112301131920707014490703A016304564E";

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white p-6 md:p-12 font-sans flex items-center justify-center">
            <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-12">

                {/* LEFT: Shipping Form */}
                <div>
                    <h1 className="font-serif text-[#D4AF37] text-3xl mb-8">Penyelesaian Pesanan</h1>
                    <div className="space-y-6">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Alamat Pengiriman</label>
                            <textarea
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                placeholder="Jl. Kopi No. 123, Jakarta Selatan..."
                                className="w-full h-32 bg-[#1a1a1a] border border-[#333] p-4 text-[#D4AF37] focus:border-[#D4AF37] outline-none rounded-sm resize-none"
                            />
                        </div>

                        <div className="bg-[#1a1a1a]/50 p-6 border border-[#333] rounded-sm flex flex-col gap-3">
                            <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">Layanan Ekspedisi</h3>
                            <select
                                value={shippingMethod}
                                onChange={(e) => setShippingMethod(e.target.value)}
                                className="w-full bg-[#1a1a1a] border border-[#333] p-4 rounded-sm text-white focus:border-[#D4AF37] outline-none"
                            >
                                <option value="JNE">JNE Reguler</option>
                                <option value="J&T">J&T Express</option>
                                <option value="SiCepat">SiCepat REG</option>
                                <option value="Anteraja">Anteraja</option>
                                <option value="Ninja Express">Ninja Express</option>
                                <option value="Pos Indonesia">Pos Indonesia</option>
                                <option value="GoSend">GoSend / GrabExpress (Instant)</option>
                            </select>
                        </div>

                        <div className="bg-[#1a1a1a]/50 p-6 border border-[#333] rounded-sm flex flex-col gap-3">
                            <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">Metode Pembayaran</h3>

                            {/* QRIS */}
                            <div onClick={() => setPaymentMethod('qris')} className={`flex flex-col gap-2 p-3 border rounded-sm cursor-pointer transition-colors ${paymentMethod === 'qris' ? 'border-[#D4AF37] bg-[#D4AF37]/5' : 'border-[#333] hover:border-gray-500'}`}>
                                <div className="flex items-center gap-3">
                                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentMethod === 'qris' ? 'border-[#D4AF37]' : 'border-gray-500'}`}>
                                        {paymentMethod === 'qris' && <div className="w-2 h-2 rounded-full bg-[#D4AF37]"></div>}
                                    </div>
                                    <span className={paymentMethod === 'qris' ? 'text-[#D4AF37] font-bold' : 'text-gray-300'}>QRIS</span>
                                </div>
                                {paymentMethod === 'qris' && (
                                    <div className="ml-7 mt-2 p-4 bg-white rounded-md flex flex-col items-center w-fit border-2 border-gray-200">
                                        <img src={fakeQrisUrl} alt="Fake QRIS" className="w-48 h-48" />
                                        <div className="text-center mt-3">
                                            <p className="text-black text-sm font-bold uppercase tracking-wider">BeanVoyage ID</p>
                                            <p className="text-gray-500 text-[10px] mt-1 font-mono">NMID: ID1019000085817</p>
                                            <p className="text-[#D4AF37] text-xs font-bold mt-2">Rp 109.000</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* DANA */}
                            <div onClick={() => setPaymentMethod('dana')} className={`flex items-center gap-3 p-3 border rounded-sm cursor-pointer transition-colors ${paymentMethod === 'dana' ? 'border-[#D4AF37] bg-[#D4AF37]/5' : 'border-[#333] hover:border-gray-500'}`}>
                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentMethod === 'dana' ? 'border-[#D4AF37]' : 'border-gray-500'}`}>
                                    {paymentMethod === 'dana' && <div className="w-2 h-2 rounded-full bg-[#D4AF37]"></div>}
                                </div>
                                <span className={paymentMethod === 'dana' ? 'text-[#D4AF37] font-bold' : 'text-gray-300'}>DANA</span>
                            </div>

                            {/* ShopeePay */}
                            <div onClick={() => setPaymentMethod('shopeepay')} className={`flex items-center gap-3 p-3 border rounded-sm cursor-pointer transition-colors ${paymentMethod === 'shopeepay' ? 'border-[#D4AF37] bg-[#D4AF37]/5' : 'border-[#333] hover:border-gray-500'}`}>
                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentMethod === 'shopeepay' ? 'border-[#D4AF37]' : 'border-gray-500'}`}>
                                    {paymentMethod === 'shopeepay' && <div className="w-2 h-2 rounded-full bg-[#D4AF37]"></div>}
                                </div>
                                <span className={paymentMethod === 'shopeepay' ? 'text-[#D4AF37] font-bold' : 'text-gray-300'}>ShopeePay</span>
                            </div>

                            {/* Transfer Bank */}
                            <div onClick={() => setPaymentMethod('bank_transfer')} className={`flex flex-col gap-2 p-3 border rounded-sm cursor-pointer transition-colors ${paymentMethod === 'bank_transfer' ? 'border-[#D4AF37] bg-[#D4AF37]/5' : 'border-[#333] hover:border-gray-500'}`}>
                                <div className="flex items-center gap-3">
                                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentMethod === 'bank_transfer' ? 'border-[#D4AF37]' : 'border-gray-500'}`}>
                                        {paymentMethod === 'bank_transfer' && <div className="w-2 h-2 rounded-full bg-[#D4AF37]"></div>}
                                    </div>
                                    <span className={paymentMethod === 'bank_transfer' ? 'text-[#D4AF37] font-bold' : 'text-gray-300'}>Transfer Bank (Virtual Account)</span>
                                </div>
                                {paymentMethod === 'bank_transfer' && (
                                    <div className="ml-7 mt-2 text-xs text-gray-400" onClick={(e) => e.stopPropagation()}>
                                        <p className="mb-2">Pilih Bank Tujuan:</p>
                                        <select className="w-full bg-[#1a1a1a] border border-[#333] p-3 rounded-sm text-white focus:border-[#D4AF37] outline-none">
                                            <option>BCA Virtual Account (80777 xxxx xxxx)</option>
                                            <option>Mandiri Virtual Account (89508 xxxx xxxx)</option>
                                            <option>BNI Virtual Account (8213 xxxx xxxx)</option>
                                            <option>BRI Virtual Account (80008 xxxx xxxx)</option>
                                        </select>
                                    </div>
                                )}
                            </div>

                            {/* COD */}
                            <div onClick={() => setPaymentMethod('cod')} className={`flex items-center gap-3 p-3 border rounded-sm cursor-pointer transition-colors ${paymentMethod === 'cod' ? 'border-[#D4AF37] bg-[#D4AF37]/5' : 'border-[#333] hover:border-gray-500'}`}>
                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentMethod === 'cod' ? 'border-[#D4AF37]' : 'border-gray-500'}`}>
                                    {paymentMethod === 'cod' && <div className="w-2 h-2 rounded-full bg-[#D4AF37]"></div>}
                                </div>
                                <span className={paymentMethod === 'cod' ? 'text-[#D4AF37] font-bold' : 'text-gray-300'}>Cash on Delivery (COD)</span>
                            </div>

                            {/* Paylater */}
                            <div onClick={() => setPaymentMethod('paylater')} className={`flex items-center gap-3 p-3 border rounded-sm cursor-pointer transition-colors ${paymentMethod === 'paylater' ? 'border-[#D4AF37] bg-[#D4AF37]/5' : 'border-[#333] hover:border-gray-500'}`}>
                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentMethod === 'paylater' ? 'border-[#D4AF37]' : 'border-gray-500'}`}>
                                    {paymentMethod === 'paylater' && <div className="w-2 h-2 rounded-full bg-[#D4AF37]"></div>}
                                </div>
                                <span className={paymentMethod === 'paylater' ? 'text-[#D4AF37] font-bold' : 'text-gray-300'}>Paylater (Beli Sekarang Bayar Nanti)</span>
                            </div>

                        </div>
                    </div>
                </div>

                {/* RIGHT: Order Summary */}
                <div className="bg-[#1a1a1a] border border-[#D4AF37] p-8 md:p-10 rounded-sm shadow-xl shadow-[#D4AF37]/5 h-fit">
                    <h2 className="font-serif text-2xl text-white mb-6">Ringkasan Pesanan</h2>

                    {/* Product Card */}
                    <div className="flex gap-4 border-b border-gray-800 pb-6 mb-6">
                        <div className="w-20 h-20 bg-[#000] border border-[#333] flex items-center justify-center">
                            <span className="text-[#D4AF37] text-2xl font-serif">BV</span>
                        </div>
                        <div>
                            <h3 className="text-[#D4AF37] font-bold">The Weekend Voyager</h3>
                            <p className="text-gray-500 text-xs mt-1">Asal Tunggal, 200g, Bulanan</p>
                        </div>
                    </div>

                    <div className="space-y-3 text-sm mb-8">
                        <div className="flex justify-between text-gray-400">
                            <span>Subtotal</span>
                            <span>Rp 109.000</span>
                        </div>
                        <div className="flex justify-between text-gray-400">
                            <span>Pengiriman ({shippingMethod})</span>
                            <span>Gratis</span>
                        </div>
                        <div className="border-t border-gray-800 my-4"></div>
                        <div className="flex justify-between text-xl font-serif text-[#D4AF37]">
                            <span>Total</span>
                            <span>Rp 109.000</span>
                        </div>
                    </div>

                    <button
                        onClick={handlePayment}
                        disabled={isProcessing}
                        className="w-full bg-[#D4AF37] hover:bg-[#b5952f] text-black py-4 font-bold uppercase tracking-widest transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isProcessing ? 'Memproses...' : 'Proses Pembayaran'}
                    </button>
                    <p className="text-center text-gray-600 text-[10px] mt-4 uppercase tracking-widest">
                        Simulasi Pembayaran Aman - {paymentMethod.replace('_', ' ').toUpperCase()}
                    </p>
                </div>

            </div>
        </div>
    );
}

