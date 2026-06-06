import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Manajemen Karyawan — HRConnect',
  description: 'Sistem CRM dan CRUD Data Karyawan Premium',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{
        minHeight: '100vh',
        background: 'radial-gradient(circle at top right, #fdfbf7, #f4f7fa 40%, #eff2f6 100%)',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        margin: 0,
      }}>
        {/* Top Premium Sticky Header */}
        <header style={{
          background: 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(226, 232, 240, 0.8)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.02)',
        }}>
          <div style={{
            maxWidth: '1200px',
            margin: '0 auto',
            padding: '0 1.5rem',
            height: '4rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
              <div style={{
                width: '2.5rem',
                height: '2.5rem',
                borderRadius: '0.75rem',
                background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.25rem',
                flexShrink: 0,
                boxShadow: '0 4px 14px rgb(79 70 229 / 0.25)',
              }}>
                👥
              </div>
              <div>
                <span style={{ fontSize: '1.0625rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em', display: 'block', lineHeight: 1.2 }}>
                  HRConnect
                </span>
                <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>
                  Sistem Manajemen Karyawan
                </span>
              </div>
            </div>
            
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.8125rem',
              fontWeight: 700,
              color: '#4f46e5',
              background: '#eef2ff',
              padding: '0.5rem 1rem',
              borderRadius: '0.625rem',
              border: '1px solid #e0e7ff',
            }}>
              <span style={{
                width: '0.5rem',
                height: '0.5rem',
                background: '#10b981',
                borderRadius: '9999px',
                display: 'inline-block',
                boxShadow: '0 0 8px #10b981',
              }}></span>
              Sistem Aktif
            </div>
          </div>
        </header>

        {/* Main Workspace Container */}
        <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2.5rem 1.5rem' }}>
          {children}
        </main>

        {/* Made By Footer */}
        <footer style={{
          textAlign: 'center',
          padding: '2.5rem 1.5rem 4rem',
          borderTop: '1px solid rgba(226, 232, 240, 0.8)',
          background: 'rgba(255, 255, 255, 0.4)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.5rem',
        }}>
          <p style={{ margin: 0, fontSize: '0.9375rem', fontWeight: 600, color: '#475569' }}>
            Made with ❤️ by{' '}
            <span style={{
              background: 'linear-gradient(135deg, #4f46e5, #7c3aed, #ec4899)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontWeight: 800,
              fontSize: '1rem',
            }}>
              Nazwa Djulia
            </span>
          </p>
          <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500 }}>
            © {new Date().getFullYear()} HRConnect. All rights reserved.
          </p>
        </footer>
      </body>
    </html>
  );
}
