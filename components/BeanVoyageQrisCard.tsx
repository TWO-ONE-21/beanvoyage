'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Download } from 'lucide-react';

interface BeanVoyageQrisCardProps {
  qrString: string;
  merchantName?: string;
  merchantCity?: string;
  nmid?: string;
  amountFormatted: string;
}

const PAYMENT_CHANNELS = ['GoPay', 'OVO', 'ShopeePay', 'BCA', 'Mandiri', 'BRI', 'BNI'];

const MARK_PATH_UPPER =
  'M 378.32 113.79 C 370.23 105.26, 361.06 97.88, 351.04 91.72 C 339.89 84.87, 327.93 79.59, 315.48 75.55 C 304.05 71.84, 292.24 69.51, 280.25 68.82 C 268.64 68.16, 257.01 69.02, 245.62 71.36 C 234.01 73.74, 222.81 77.61, 212.13 82.75 C 200.97 88.12, 190.56 94.78, 180.88 102.50 C 170.63 110.67, 161.37 119.88, 152.97 129.95 C 143.99 140.73, 136.17 152.26, 129.29 164.49 C 121.44 178.45, 115.02 192.97, 109.46 207.99 C 104.30 221.92, 100.22 236.08, 97.50 250.69 C 95.01 264.08, 93.70 277.57, 93.78 291.20 C 93.87 304.00, 95.18 316.69, 97.95 329.19 C 102.54 349.96, 106.41 351.09, 127.29 346.98 C 140.55 344.37, 153.45 340.04, 165.37 333.66 C 176.08 327.92, 185.84 320.61, 194.61 312.20 C 203.55 303.63, 211.35 294.12, 218.61 284.08 C 226.27 273.47, 233.15 262.54, 240.04 251.40 C 247.44 239.43, 254.62 227.57, 262.46 215.89 C 270.37 204.12, 278.74 192.84, 288.27 182.35 C 298.32 171.30, 309.49 161.38, 321.94 153.12 C 335.72 143.97, 350.84 137.02, 366.68 132.25 C 379.64 128.35, 387.63 123.61, 378.32 113.79 Z';

const MARK_PATH_LOWER =
  'M 133.68 398.21 C 141.77 406.74, 150.94 414.12, 160.96 420.28 C 172.11 427.13, 184.07 432.41, 196.52 436.45 C 207.95 440.16, 219.76 442.49, 231.75 443.18 C 243.36 443.84, 254.99 442.98, 266.38 440.64 C 277.99 438.26, 289.19 434.39, 299.87 429.25 C 311.03 423.88, 321.44 417.22, 331.12 409.50 C 341.37 401.33, 350.63 392.12, 359.03 382.05 C 368.01 371.27, 375.83 359.74, 382.71 347.51 C 390.56 333.55, 396.98 319.03, 402.54 304.01 C 407.70 290.08, 411.78 275.92, 414.50 261.31 C 416.99 247.92, 418.30 234.43, 418.22 220.80 C 418.13 208.00, 416.82 195.31, 414.05 182.81 C 409.46 162.04, 405.59 160.91, 384.71 165.02 C 371.45 167.63, 358.55 171.96, 346.63 178.34 C 335.92 184.08, 326.16 191.39, 317.39 199.80 C 308.45 208.37, 300.65 217.88, 293.39 227.92 C 285.73 238.53, 278.85 249.46, 271.96 260.60 C 264.56 272.57, 257.38 284.43, 249.54 296.11 C 241.63 307.88, 233.26 319.16, 223.73 329.65 C 213.68 340.70, 202.51 350.62, 190.06 358.88 C 176.28 368.03, 161.16 374.98, 145.32 379.75 C 132.36 383.65, 124.37 388.39, 133.68 398.21 Z';

function isFinderModule(r: number, c: number, size: number): boolean {
  return (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
}

export default function BeanVoyageQrisCard({
  qrString,
  merchantName = 'BeanVoyage',
  merchantCity = 'Indonesia',
  nmid,
  amountFormatted,
}: BeanVoyageQrisCardProps) {
  const uid = useId().replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const qrMatrix = useMemo(() => {
    const generated = QRCode.create(qrString, { errorCorrectionLevel: 'M' });
    const size = generated.modules.size;
    const qrBoxSize = 560;
    const quietModules = 4; // ISO/IEC 18004 standard quiet zone
    const unit = qrBoxSize / (size + quietModules * 2);
    const boxX = (780 - qrBoxSize) / 2;
    const boxY = 270;
    const originX = boxX + quietModules * unit;
    const originY = boxY + quietModules * unit;

    const dataRects: Array<{ x: number; y: number; s: number; rx: number }> = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (generated.modules.get(r, c) && !isFinderModule(r, c, size)) {
          dataRects.push({
            x: originX + c * unit + unit * 0.05,
            y: originY + r * unit + unit * 0.05,
            s: unit * 0.9,
            rx: unit * 0.24,
          });
        }
      }
    }

    const finders = [
      { fx: originX, fy: originY },
      { fx: originX + (size - 7) * unit, fy: originY },
      { fx: originX, fy: originY + (size - 7) * unit },
    ];

    return { unit, boxX, boxY, qrBoxSize, dataRects, finders };
  }, [qrString]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const subtitleParts = [merchantCity.toUpperCase()];
  if (nmid) subtitleParts.push(`NMID: ${nmid}`);

  const handleDownloadPng = async () => {
    if (!svgRef.current) return;
    setDownloading(true);
    try {
      const serializer = new XMLSerializer();
      const svgMarkup = serializer.serializeToString(svgRef.current);
      const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);

      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 820;
        canvas.height = 1172;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#090909';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 20, 20, 780, 1132);
          const pngUrl = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.href = pngUrl;
          link.download = `beanvoyage-qris-${amountFormatted.replace(/[^0-9]/g, '') || 'order'}.png`;
          link.click();
        }
        URL.revokeObjectURL(blobUrl);
        setDownloading(false);
      };
      img.onerror = () => {
        URL.revokeObjectURL(blobUrl);
        setDownloading(false);
      };
      img.src = blobUrl;
    } catch {
      setDownloading(false);
    }
  };

  const pillW = 80;
  const pillGap = 12;
  const pillStartX = (780 - (PAYMENT_CHANNELS.length * pillW + (PAYMENT_CHANNELS.length - 1) * pillGap)) / 2;

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-[360px] mx-auto">
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 780 1132"
        className="w-full h-auto drop-shadow-2xl select-none"
        role="img"
        aria-label={`QRIS Pembayaran ${merchantName}`}
      >
        <defs>
          <clipPath id={`${uid}-clip`}>
            <rect x="10" y="10" width="760" height="1112" rx="26" />
          </clipPath>
          <linearGradient id={`${uid}-ribbon`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9E781E" />
            <stop offset="50%" stopColor="#F2D98A" />
            <stop offset="100%" stopColor="#B88E26" />
          </linearGradient>
          <linearGradient id={`${uid}-upper`} x1="14%" y1="8%" x2="84%" y2="86%">
            <stop offset="0%" stopColor="#F6E4A8" />
            <stop offset="58%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#9E781E" />
          </linearGradient>
          <linearGradient id={`${uid}-lower`} x1="86%" y1="92%" x2="16%" y2="14%">
            <stop offset="0%" stopColor="#F3DC96" />
            <stop offset="48%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#9E781E" />
          </linearGradient>
        </defs>

        <g clipPath={`url(#${uid}-clip)`}>
          <rect x="10" y="10" width="760" height="1112" fill="#FFFDF8" />
          <rect x="10" y="10" width="760" height="142" fill="#120E0A" />
          <polygon points="570,10 770,10 770,131" fill="#D4AF37" fillOpacity="0.12" />
          <rect x="10" y="148" width="760" height="6" fill={`url(#${uid}-ribbon)`} />

          {/* Left QRIS Badge */}
          <g transform="translate(56, 46)">
            <rect x="0" y="0" width="118" height="42" rx="7" fill="#FFFFFF" />
            <text
              x="59"
              y="30"
              textAnchor="middle"
              fontFamily="Inter, system-ui, -apple-system, sans-serif"
              fontSize="25"
              fontWeight="800"
              letterSpacing="2"
              fill="#120E0A"
            >
              QRIS
            </text>
            <text
              x="0"
              y="64"
              fontFamily="Inter, system-ui, -apple-system, sans-serif"
              fontSize="10.5"
              fontWeight="500"
              letterSpacing="1.4"
              fill="#C9B78A"
            >
              QR CODE INDONESIAN STANDARD
            </text>
          </g>

          {/* Right BeanVoyage Brand */}
          <g transform="translate(516, 48)">
            <g transform="translate(0, 4) scale(0.095)">
              <path d={MARK_PATH_UPPER} fill={`url(#${uid}-upper)`} />
              <path d={MARK_PATH_LOWER} fill={`url(#${uid}-lower)`} />
            </g>
            <text x="60" y="32" fontFamily="Georgia, serif" fontSize="24" fontWeight="700" fill="#F6E4A8">
              BeanVoyage
            </text>
            <text
              x="60"
              y="50"
              fontFamily="Inter, system-ui, -apple-system, sans-serif"
              fontSize="9.5"
              letterSpacing="2.2"
              fill="#A69570"
            >
              DIGITAL CHECKOUT
            </text>
          </g>

          {/* Merchant Info */}
          <text
            x="390"
            y="204"
            textAnchor="middle"
            fontFamily="Inter, system-ui, -apple-system, sans-serif"
            fontSize="27"
            fontWeight="700"
            letterSpacing="0.6"
            fill="#16120E"
          >
            {merchantName.toUpperCase()}
          </text>
          <text
            x="390"
            y="236"
            textAnchor="middle"
            fontFamily="ui-monospace, Menlo, monospace"
            fontSize="14"
            fontWeight="600"
            fill="#6F5932"
          >
            {subtitleParts.join('  •  ')}
          </text>

          {/* Gold Corner Brackets */}
          <path d="M 98 304 L 98 274 Q 98 258 114 258 L 146 258" fill="none" stroke="#D4AF37" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 634 258 L 666 258 Q 682 258 682 274 L 682 304" fill="none" stroke="#D4AF37" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 98 796 L 98 826 Q 98 842 114 842 L 146 842" fill="none" stroke="#D4AF37" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 634 842 L 666 842 Q 682 842 682 826 L 682 796" fill="none" stroke="#D4AF37" strokeWidth="4.5" strokeLinecap="round" />

          {/* Pure White Quiet-Zone QR Box */}
          <rect
            x={qrMatrix.boxX}
            y={qrMatrix.boxY}
            width={qrMatrix.qrBoxSize}
            height={qrMatrix.qrBoxSize}
            rx="12"
            fill="#FFFFFF"
            stroke="#EFE6CE"
            strokeWidth="1"
          />

          {/* Rounded Squircle Modules */}
          {qrMatrix.dataRects.map((m, idx) => (
            <rect key={idx} x={m.x} y={m.y} width={m.s} height={m.s} rx={m.rx} fill="#0D0B09" />
          ))}

          {/* iPhone/Android Crisp Finder Eyes */}
          {qrMatrix.finders.map((f, idx) => (
            <g key={idx}>
              <rect
                x={f.fx}
                y={f.fy}
                width={7 * qrMatrix.unit}
                height={7 * qrMatrix.unit}
                rx={0.9 * qrMatrix.unit}
                fill="#0D0B09"
              />
              <rect
                x={f.fx + qrMatrix.unit}
                y={f.fy + qrMatrix.unit}
                width={5 * qrMatrix.unit}
                height={5 * qrMatrix.unit}
                rx={0.6 * qrMatrix.unit}
                fill="#FFFFFF"
              />
              <rect
                x={f.fx + 2 * qrMatrix.unit}
                y={f.fy + 2 * qrMatrix.unit}
                width={3 * qrMatrix.unit}
                height={3 * qrMatrix.unit}
                rx={0.38 * qrMatrix.unit}
                fill="#0D0B09"
              />
            </g>
          ))}

          {/* Amount & Countdown */}
          <rect x="98" y="874" width="584" height="84" rx="14" fill="#FAF5E8" stroke="#DEC992" strokeWidth="1.5" />
          <text
            x="128"
            y="904"
            fontFamily="Inter, system-ui, -apple-system, sans-serif"
            fontSize="12"
            fontWeight="700"
            letterSpacing="1.6"
            fill="#7D622A"
          >
            TOTAL PEMBAYARAN OTOMATIS
          </text>
          <text x="128" y="940" fontFamily="Georgia, serif" fontSize="34" fontWeight="700" fill="#16120E">
            {amountFormatted}
          </text>
          <rect x="528" y="898" width="128" height="36" rx="18" fill="#120E0A" />
          <text
            x="592"
            y="921"
            textAnchor="middle"
            fontFamily="ui-monospace, Menlo, monospace"
            fontSize="14"
            fontWeight="700"
            fill="#F3DC96"
          >
            {mins} : {secs}
          </text>

          {/* Supported Payment Channels (Without DANA) */}
          <text
            x="390"
            y="1004"
            textAnchor="middle"
            fontFamily="Inter, system-ui, -apple-system, sans-serif"
            fontSize="12"
            fontWeight="600"
            letterSpacing="1.4"
            fill="#6F6554"
          >
            MENERIMA PEMBAYARAN MELALUI
          </text>

          {PAYMENT_CHANNELS.map((ch, idx) => {
            const px = pillStartX + idx * (pillW + pillGap);
            return (
              <g key={ch}>
                <rect x={px} y="1032" width={pillW} height="30" rx="15" fill="#F4EFE2" stroke="#DFD3B4" strokeWidth="1" />
                <text
                  x={px + pillW / 2}
                  y="1051"
                  textAnchor="middle"
                  fontFamily="Inter, system-ui, -apple-system, sans-serif"
                  fontSize="11.5"
                  fontWeight="600"
                  fill="#463922"
                >
                  {ch}
                </text>
              </g>
            );
          })}
        </g>

        <rect x="10" y="10" width="760" height="1112" rx="26" fill="none" stroke="#D4AF37" strokeWidth="2.5" />
      </svg>

      <button
        type="button"
        onClick={handleDownloadPng}
        disabled={downloading}
        className="w-full py-2.5 px-4 bg-[#1a1a1a] hover:bg-[#242424] border border-[#D4AF37]/50 text-[#D4AF37] text-xs font-bold uppercase tracking-widest rounded-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
      >
        <Download className="w-4 h-4" />
        {downloading ? 'Menyiapkan Gambar...' : 'Simpan Gambar QRIS (PNG)'}
      </button>
    </div>
  );
}
