import { prisma } from '@/lib/prisma';
import EmployeeForm from './employees/EmployeeForm';
import { deleteEmployee } from './employees/actions';
import Image from 'next/image';

export default async function EmployeesPage() {
  const [departments, positions, skills, employees] = await Promise.all([
    prisma.department.findMany({ orderBy: { name: 'asc' } }),
    prisma.position.findMany({ orderBy: { name: 'asc' } }),
    prisma.skill.findMany({ orderBy: { name: 'asc' } }),
    prisma.employee.findMany({
      include: {
        skills: true,
        position: {
          include: { department: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const statusConfig = {
    active:    { label: 'Aktif',           bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0', dot: '#22c55e' },
    probation: { label: 'Masa Percobaan',  bg: '#fffbeb', color: '#d97706', border: '#fde68a', dot: '#f59e0b' },
    inactive:  { label: 'Tidak Aktif',     bg: '#f1f5f9', color: '#64748b', border: '#e2e8f0', dot: '#94a3b8' },
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

      {/* Page Title */}
      <div>
        <h1 style={{
          fontSize: '1.625rem', fontWeight: 800,
          color: '#0f172a', margin: 0,
          letterSpacing: '-0.02em',
        }}>
          Manajemen Karyawan
        </h1>
        <p style={{ fontSize: '0.875rem', color: '#94a3b8', marginTop: '0.25rem', marginBottom: 0 }}>
          Kelola data karyawan perusahaan Anda
        </p>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
        {[
          { label: 'Total Karyawan', value: employees.length, icon: '👥', color: '#2563eb', bg: '#eff6ff' },
          { label: 'Aktif',          value: employees.filter(e => e.status === 'active').length,    icon: '✅', color: '#16a34a', bg: '#f0fdf4' },
          { label: 'Masa Percobaan', value: employees.filter(e => e.status === 'probation').length, icon: '⏳', color: '#d97706', bg: '#fffbeb' },
          { label: 'Tidak Aktif',   value: employees.filter(e => e.status === 'inactive').length,  icon: '⛔', color: '#64748b', bg: '#f1f5f9' },
        ].map(({ label, value, icon, color, bg }) => (
          <div key={label} style={{
            background: 'white', border: '1px solid #e2e8f0',
            borderRadius: '0.875rem', padding: '1.25rem',
            display: 'flex', alignItems: 'center', gap: '1rem',
            boxShadow: '0 1px 3px rgb(0 0 0 / 0.06)',
          }}>
            <div style={{
              width: '2.75rem', height: '2.75rem', borderRadius: '0.75rem',
              background: bg, display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '1.25rem', flexShrink: 0,
            }}>{icon}</div>
            <div>
              <p style={{ fontSize: '1.5rem', fontWeight: 800, color, margin: 0, lineHeight: 1 }}>
                {value}
              </p>
              <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: '0.125rem 0 0', fontWeight: 500 }}>
                {label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Main grid: Form + Table */}
      <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: '1.5rem', alignItems: 'start' }}>

        {/* Form */}
        <div style={{ position: 'sticky', top: '5rem' }}>
          <EmployeeForm departments={departments} positions={positions} skills={skills} />
        </div>

        {/* Tabel */}
        <div style={{
          background: 'white', border: '1px solid #e2e8f0',
          borderRadius: '1rem', overflow: 'hidden',
          boxShadow: '0 1px 3px rgb(0 0 0 / 0.08)',
        }}>
          {/* Table Header */}
          <div style={{
            padding: '1.25rem 1.5rem', borderBottom: '1px solid #f1f5f9',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            background: 'linear-gradient(to right, #f8fafc, white)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: '2.25rem', height: '2.25rem', borderRadius: '0.625rem',
                background: '#f8fafc', border: '1px solid #e2e8f0',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem',
              }}>📋</div>
              <div>
                <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  Daftar Karyawan
                </h2>
                <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: 0 }}>
                  {employees.length} karyawan terdaftar
                </p>
              </div>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  {['Karyawan', 'Gender', 'Departemen & Jabatan', 'Skill', 'Status', 'Aksi'].map((h) => (
                    <th key={h} style={{
                      padding: '0.75rem 1rem', textAlign: 'left',
                      fontSize: '0.6875rem', fontWeight: 700,
                      textTransform: 'uppercase', letterSpacing: '0.06em',
                      color: '#94a3b8', whiteSpace: 'nowrap',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {employees.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{
                      textAlign: 'center', padding: '4rem 2rem',
                      color: '#94a3b8', fontSize: '0.9375rem',
                    }}>
                      <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>👤</div>
                      <p style={{ fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
                        Belum ada karyawan
                      </p>
                      <p style={{ fontSize: '0.8125rem' }}>
                        Tambahkan karyawan menggunakan form di sebelah kiri.
                      </p>
                    </td>
                  </tr>
                )}
                {employees.map((emp, i) => {
                  const st = statusConfig[emp.status as keyof typeof statusConfig] ?? statusConfig.inactive;
                  const initials = emp.name
                    .split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase();

                  return (
                    <tr key={emp.id} style={{
                      borderBottom: i < employees.length - 1 ? '1px solid #f1f5f9' : 'none',
                      transition: 'background 0.1s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#fafbff')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      {/* Karyawan: foto + nama + email */}
                      <td style={{ padding: '0.875rem 1rem', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          {emp.photoPath ? (
                            <Image
                              src={emp.photoPath} alt={emp.name}
                              width={40} height={40}
                              style={{
                                width: '2.5rem', height: '2.5rem',
                                borderRadius: '9999px', objectFit: 'cover',
                                border: '2px solid white',
                                boxShadow: '0 1px 3px rgb(0 0 0 / 0.1)',
                              }}
                            />
                          ) : (
                            <div style={{
                              width: '2.5rem', height: '2.5rem', borderRadius: '9999px',
                              background: 'linear-gradient(135deg, #e0e7ff, #c7d2fe)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: '0.75rem', fontWeight: 700, color: '#4338ca',
                              border: '2px solid white', boxShadow: '0 1px 3px rgb(0 0 0 / 0.1)',
                              flexShrink: 0,
                            }}>{initials}</div>
                          )}
                          <div>
                            <p style={{ fontWeight: 600, color: '#0f172a', margin: 0 }}>{emp.name}</p>
                            <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: 0 }}>{emp.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Gender */}
                      <td style={{ padding: '0.875rem 1rem', color: '#475569', whiteSpace: 'nowrap' }}>
                        {emp.gender === 'male' ? '👨 Laki-laki' : '👩 Perempuan'}
                      </td>

                      {/* Departemen & Jabatan */}
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <p style={{ fontWeight: 600, color: '#0f172a', margin: 0 }}>{emp.position.name}</p>
                        <p style={{
                          fontSize: '0.75rem', color: '#94a3b8', margin: 0,
                          display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
                        }}>
                          <span>🏢</span> {emp.position.department.name}
                        </p>
                      </td>

                      {/* Skill */}
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', maxWidth: '200px' }}>
                          {emp.skills.length === 0 ? (
                            <span style={{ color: '#cbd5e1', fontSize: '0.75rem' }}>—</span>
                          ) : (
                            emp.skills.map((s) => (
                              <span key={s.id} style={{
                                display: 'inline-flex', alignItems: 'center',
                                padding: '0.2rem 0.5rem',
                                background: '#ede9fe', color: '#5b21b6',
                                borderRadius: '9999px', fontSize: '0.6875rem',
                                fontWeight: 600, whiteSpace: 'nowrap',
                              }}>{s.name}</span>
                            ))
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
                          padding: '0.3rem 0.75rem',
                          background: st.bg, color: st.color,
                          border: `1px solid ${st.border}`,
                          borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600,
                          whiteSpace: 'nowrap',
                        }}>
                          <span style={{
                            width: '0.5rem', height: '0.5rem', borderRadius: '9999px',
                            background: st.dot, display: 'inline-block',
                          }} />
                          {st.label}
                        </span>
                      </td>

                      {/* Aksi */}
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <form action={async () => {
                          'use server';
                          await deleteEmployee(emp.id);
                        }}>
                          <button
                            type="submit"
                            onClick={(e) => {
                              if (!confirm(`Hapus karyawan "${emp.name}"?\n\nTindakan ini tidak bisa dibatalkan.`)) {
                                e.preventDefault();
                              }
                            }}
                            style={{
                              display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
                              padding: '0.375rem 0.75rem',
                              background: '#fef2f2', color: '#dc2626',
                              fontSize: '0.8125rem', fontWeight: 600,
                              border: '1px solid #fecaca', borderRadius: '0.5rem',
                              cursor: 'pointer', transition: 'all 0.15s',
                              fontFamily: 'inherit',
                            }}
                            onMouseEnter={(e) => {
                              const el = e.currentTarget;
                              el.style.background = '#fee2e2';
                              el.style.borderColor = '#f87171';
                            }}
                            onMouseLeave={(e) => {
                              const el = e.currentTarget;
                              el.style.background = '#fef2f2';
                              el.style.borderColor = '#fecaca';
                            }}
                          >
                            🗑️ Hapus
                          </button>
                        </form>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
