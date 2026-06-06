import { prisma } from '@/lib/prisma';
import EmployeeForm from './employees/EmployeeForm';
import DeleteButton from './employees/DeleteButton';
import Image from 'next/image';
import Link from 'next/link';

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function EmployeesPage(props: {
  searchParams: SearchParams;
}) {
  const searchParams = await props.searchParams;
  const editIdStr = searchParams.edit;
  const editId = editIdStr ? parseInt(editIdStr as string) : undefined;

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

  // Fetch the employee to edit if editId exists
  let editEmployee = null;
  if (editId && !isNaN(editId)) {
    editEmployee = await prisma.employee.findUnique({
      where: { id: editId },
      include: {
        skills: true,
        position: {
          include: { department: true },
        },
      },
    });
  }

  const statusConfig = {
    active:    { label: 'Aktif',           bg: '#ecfdf5', color: '#059669', border: '#a7f3d0', dot: '#10b981' },
    probation: { label: 'Masa Percobaan',  bg: '#fffbeb', color: '#d97706', border: '#fde68a', dot: '#f59e0b' },
    inactive:  { label: 'Tidak Aktif',     bg: '#fef2f2', color: '#dc2626', border: '#fecaca', dot: '#ef4444' },
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '2rem' }}>
      
      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        {[
          { label: 'Total Karyawan', value: employees.length, icon: '👥', color: '#4f46e5', bg: '#eef2ff', border: '#e0e7ff', accent: '#4f46e5' },
          { label: 'Karyawan Aktif', value: employees.filter(e => e.status === 'active').length, icon: '✅', color: '#10b981', bg: '#ecfdf5', border: '#d1fae5', accent: '#10b981' },
          { label: 'Masa Percobaan', value: employees.filter(e => e.status === 'probation').length, icon: '⏳', color: '#f59e0b', bg: '#fffbeb', border: '#fef3c7', accent: '#f59e0b' },
          { label: 'Tidak Aktif', value: employees.filter(e => e.status === 'inactive').length, icon: '⛔', color: '#ef4444', bg: '#fef2f2', border: '#fee2e2', accent: '#ef4444' },
        ].map(({ label, value, icon, color, bg, border, accent }) => (
          <div key={label} className="stats-card" style={{
            background: 'white',
            border: '1px solid #e2e8f0',
            borderLeft: `4px solid ${accent}`,
            borderRadius: '1.25rem',
            padding: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1.25rem',
            boxShadow: '0 4px 20px -2px rgb(0 0 0 / 0.04)',
            transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
            cursor: 'default',
          }}>
            <div style={{
              width: '3.25rem', height: '3.25rem', borderRadius: '1rem',
              background: bg, border: `1.5px solid ${border}`,
              display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0,
            }}>{icon}</div>
            <div>
              <p style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', margin: 0, lineHeight: 1.1, letterSpacing: '-0.03em' }}>
                {value}
              </p>
              <p style={{ fontSize: '0.8125rem', color: '#64748b', margin: '0.25rem 0 0', fontWeight: 600 }}>
                {label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid: Form (390px) + Table (1fr) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(350px, 390px) 1fr', gap: '1.75rem', alignItems: 'start' }}>
        
        {/* Left Form: Sticky */}
        <div style={{ position: 'sticky', top: '1.5rem', zIndex: 10 }}>
          <EmployeeForm 
            key={editEmployee ? editEmployee.id : 'new'}
            departments={departments} 
            positions={positions} 
            skills={skills} 
            editEmployee={editEmployee} 
          />
        </div>

        {/* Right Table */}
        <div style={{
          background: 'white',
          border: '1px solid #e2e8f0',
          borderRadius: '1.25rem',
          overflow: 'hidden',
          boxShadow: '0 4px 20px -2px rgb(0 0 0 / 0.05)',
        }}>
          {/* Table Header Section */}
          <div style={{
            padding: '1.5rem',
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'linear-gradient(to right, #f8fafc, white)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
              <div style={{
                width: '2.5rem', height: '2.5rem', borderRadius: '0.75rem',
                background: '#f8fafc', border: '1px solid #e2e8f0',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem',
                boxShadow: '0 1px 2px rgb(0 0 0 / 0.04)',
              }}>📋</div>
              <div>
                <h2 style={{ fontSize: '1.0625rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                  Daftar Karyawan
                </h2>
                <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: 0, marginTop: '0.125rem', fontWeight: 500 }}>
                  Menampilkan {employees.length} karyawan aktif di sistem
                </p>
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  {['Karyawan', 'Gender', 'Departemen & Jabatan', 'Skill Pilihan', 'Status Kerja', 'Aksi'].map((h) => (
                    <th key={h} style={{
                      padding: '1rem 1.25rem', textAlign: 'left',
                      fontSize: '0.6875rem', fontWeight: 700,
                      textTransform: 'uppercase', letterSpacing: '0.08em',
                      color: '#64748b', whiteSpace: 'nowrap',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {employees.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{
                      textAlign: 'center', padding: '6rem 2rem',
                      color: '#94a3b8',
                    }}>
                      <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>👤</div>
                      <p style={{ fontWeight: 800, color: '#334155', fontSize: '1.0625rem', margin: '0 0 0.25rem 0' }}>
                        Belum Ada Data Karyawan
                      </p>
                      <p style={{ fontSize: '0.8125rem', color: '#94a3b8', margin: 0 }}>
                        Gunakan form di sebelah kiri untuk menambahkan karyawan baru.
                      </p>
                    </td>
                  </tr>
                )}
                {employees.map((emp, i) => {
                  const st = statusConfig[emp.status as keyof typeof statusConfig] ?? statusConfig.inactive;
                  const initials = emp.name
                    .split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase();

                  return (
                    <tr key={emp.id} className="employee-row" style={{
                      borderBottom: i < employees.length - 1 ? '1px solid #f1f5f9' : 'none',
                    }}>
                      {/* Karyawan: foto + nama + email */}
                      <td style={{ padding: '1.125rem 1.25rem', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                          {emp.photoPath ? (
                            <Image
                              src={emp.photoPath} alt={emp.name}
                              width={44} height={44}
                              style={{
                                width: '2.75rem', height: '2.75rem',
                                borderRadius: '9999px', objectFit: 'cover',
                                border: '2.5px solid white',
                                boxShadow: '0 4px 10px rgb(0 0 0 / 0.1)',
                              }}
                            />
                          ) : (
                            <div style={{
                              width: '2.75rem', height: '2.75rem', borderRadius: '9999px',
                              background: 'linear-gradient(135deg, #e0e7ff, #c7d2fe)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: '0.875rem', fontWeight: 800, color: '#4338ca',
                              border: '2px solid white', boxShadow: '0 4px 10px rgb(0 0 0 / 0.08)',
                              flexShrink: 0,
                            }}>{initials}</div>
                          )}
                          <div>
                            <p style={{ fontWeight: 700, color: '#0f172a', margin: 0, fontSize: '0.9375rem' }}>{emp.name}</p>
                            <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0, marginTop: '0.125rem' }}>{emp.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Gender */}
                      <td style={{ padding: '1.125rem 1.25rem', color: '#475569', whiteSpace: 'nowrap', fontWeight: 500 }}>
                        {emp.gender === 'male' ? '👨 Laki-laki' : '👩 Perempuan'}
                      </td>

                      {/* Departemen & Jabatan */}
                      <td style={{ padding: '1.125rem 1.25rem' }}>
                        <p style={{ fontWeight: 700, color: '#0f172a', margin: 0 }}>{emp.position.name}</p>
                        <p style={{
                          fontSize: '0.75rem', color: '#64748b', margin: 0, marginTop: '0.125rem',
                          display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
                          fontWeight: 500,
                        }}>
                          <span>🏢</span> {emp.position.department.name}
                        </p>
                      </td>

                      {/* Skill */}
                      <td style={{ padding: '1.125rem 1.25rem' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', maxWidth: '220px' }}>
                          {emp.skills.length === 0 ? (
                            <span style={{ color: '#cbd5e1', fontSize: '0.75rem' }}>—</span>
                          ) : (
                            emp.skills.map((s) => (
                              <span key={s.id} style={{
                                display: 'inline-flex', alignItems: 'center',
                                padding: '0.25rem 0.625rem',
                                background: '#f5f3ff', color: '#6d28d9',
                                border: '1px solid #ddd6fe',
                                borderRadius: '9999px', fontSize: '0.6875rem',
                                fontWeight: 700, whiteSpace: 'nowrap',
                              }}>{s.name}</span>
                            ))
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td style={{ padding: '1.125rem 1.25rem' }}>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
                          padding: '0.375rem 0.875rem',
                          background: st.bg, color: st.color,
                          border: `1px solid ${st.border}`,
                          borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 700,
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
                      <td style={{ padding: '1.125rem 1.25rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <Link
                            href={`/?edit=${emp.id}`}
                            className="edit-btn"
                            style={{
                              display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
                              padding: '0.45rem 0.875rem',
                              background: '#eff6ff', color: '#2563eb',
                              fontSize: '0.8125rem', fontWeight: 700,
                              border: '1px solid #bfdbfe', borderRadius: '0.625rem',
                              cursor: 'pointer', textDecoration: 'none', transition: 'all 0.15s ease',
                              fontFamily: 'inherit',
                            }}
                          >
                            ✏️ Edit
                          </Link>
                          <DeleteButton employeeId={emp.id} employeeName={emp.name} />
                        </div>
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
