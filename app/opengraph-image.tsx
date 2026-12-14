import { ImageResponse } from 'next/og';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#FAF7F0',
          padding: '64px 72px',
          border: '18px solid #1A1410',
          color: '#1A1410',
          fontFamily: 'Georgia, serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: 'monospace',
            fontSize: 22,
            letterSpacing: '0.16em',
            color: '#63554A',
          }}
        >
          <span>BEANVOYAGE · NUSANTARA</span>
          <span style={{ color: '#2E5238', fontWeight: 700 }}>KURASI KOPI SPESIALTI</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ fontSize: 78, lineHeight: 0.96, fontWeight: 700, color: '#1A1410' }}>
            Merangkai Rasa Kopi Nusantara
          </div>
          <div
            style={{
              fontSize: 28,
              fontFamily: 'sans-serif',
              color: '#463A31',
              maxWidth: 880,
              lineHeight: 1.4,
            }}
          >
            Buku lapangan kurator kopi single-origin Indonesia dengan kalibrasi profil rasa dan kisah langsung dari petani lokal.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '2px solid #D9CEBC',
            paddingTop: 26,
            fontFamily: 'monospace',
            fontSize: 20,
            color: '#8C6414',
          }}
        >
          <span>GAYO · KINTAMANI · TORAJA · PAPANDAYAN</span>
          <span style={{ color: '#A64B2A', fontWeight: 700 }}>beanvoyage-univroyal.vercel.app</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
