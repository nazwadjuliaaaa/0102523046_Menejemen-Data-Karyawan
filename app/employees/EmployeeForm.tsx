'use client';

import { useState, useTransition, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createEmployee, updateEmployee } from './actions';

type Department = { id: number; name: string };
type Position   = { id: number; name: string; departmentId: number };
type Skill      = { id: number; name: string };

type EmployeeWithSkills = {
  id: number;
  name: string;
  email: string;
  gender: string;
  status: string;
  photoPath: string | null;
  positionId: number;
  skills: Skill[];
  position: {
    id: number;
    name: string;
    departmentId: number;
    department: {
      id: number;
      name: string;
    };
  };
};

type Props = {
  departments: Department[];
  positions:   Position[];
  skills:      Skill[];
  editEmployee?: EmployeeWithSkills | null;
};

export default function EmployeeForm({ departments, positions, skills, editEmployee }: Props) {
  const router = useRouter();
  const [selectedDeptId, setSelectedDeptId] = useState<string>(
    editEmployee ? String(editEmployee.position.department.id) : ''
  );
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(editEmployee?.photoPath || null);
  const formRef = useRef<HTMLFormElement>(null);

  const filteredPositions = positions.filter(
    (p) => p.departmentId === parseInt(selectedDeptId)
  );

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) {
      setPreviewUrl(editEmployee?.photoPath || null);
      return;
    }
    if (!file.type.startsWith('image/')) {
      setError('File harus berupa gambar (JPG, PNG, WEBP).');
      e.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Ukuran foto maksimal 2MB.');
      e.target.value = '';
      return;
    }
    setError(null);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      try {
        if (editEmployee) {
          await updateEmployee(editEmployee.id, formData);
          setSuccess(true);
          setTimeout(() => {
            setSuccess(false);
            router.push('/');
          }, 1000);
        } else {
          await createEmployee(formData);
          setSuccess(true);
          setSelectedDeptId('');
          setPreviewUrl(null);
          formRef.current?.reset();
          setTimeout(() => setSuccess(false), 4000);
        }
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('Terjadi kesalahan. Silakan coba lagi.');
        }
      }
    });
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    border: '1.5px solid #e2e8f0',
    borderRadius: '0.625rem',
    padding: '0.6875rem 1rem',
    fontSize: '0.875rem',
    fontFamily: 'inherit',
    color: '#0f172a',
    background: 'white',
    outline: 'none',
    transition: 'all 0.15s ease',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.8125rem',
    fontWeight: 600,
    color: '#475569',
    marginBottom: '0.375rem',
    letterSpacing: '0.01em',
  };

  return (
    <div style={{
      background: 'white',
      border: '1px solid #e2e8f0',
      borderRadius: '1.25rem',
      boxShadow: '0 4px 20px -2px rgb(0 0 0 / 0.05), 0 2px 8px -1px rgb(0 0 0 / 0.03)',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '1.5rem',
        borderBottom: '1px solid #f1f5f9',
        display: 'flex',
        alignItems: 'center',
        gap: '0.875rem',
        background: editEmployee 
          ? 'linear-gradient(to right, #eff6ff, #faf5ff)'
          : 'linear-gradient(to right, #eef2ff, #f5f3ff)',
      }}>
        <div style={{
          width: '2.5rem', height: '2.5rem', borderRadius: '0.75rem',
          background: editEmployee
            ? 'linear-gradient(135deg, #3b82f6, #a855f7)'
            : 'linear-gradient(135deg, #4f46e5, #7c3aed)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.2rem', flexShrink: 0,
          boxShadow: '0 4px 12px rgb(99 102 241 / 0.2)',
        }}>
          {editEmployee ? '✏️' : '➕'}
        </div>
        <div>
          <h2 style={{ fontSize: '1.0625rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            {editEmployee ? 'Edit Karyawan' : 'Tambah Karyawan'}
          </h2>
          <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: 0, marginTop: '0.125rem' }}>
            {editEmployee ? 'Ubah informasi detail karyawan' : 'Isi semua field yang diperlukan'}
          </p>
        </div>
      </div>

      {/* Form Body */}
      <form ref={formRef} onSubmit={handleSubmit} style={{ padding: '1.5rem' }}>

        {/* Alert Error */}
        {error && (
          <div style={{
            marginBottom: '1.25rem', padding: '0.875rem 1rem',
            background: '#fef2f2', border: '1px solid #fecaca',
            borderRadius: '0.625rem', color: '#dc2626',
            fontSize: '0.875rem', display: 'flex', gap: '0.5rem', alignItems: 'center',
            animation: 'fadeInUp 0.2s ease-out',
          }}>
            <span>⚠️</span>
            <span style={{ fontWeight: 500 }}>{error}</span>
          </div>
        )}

        {/* Alert Success */}
        {success && (
          <div style={{
            marginBottom: '1.25rem', padding: '0.875rem 1rem',
            background: '#f0fdf4', border: '1px solid #bbf7d0',
            borderRadius: '0.625rem', color: '#16a34a',
            fontSize: '0.875rem', display: 'flex', gap: '0.5rem', alignItems: 'center',
            animation: 'fadeInUp 0.2s ease-out',
          }}>
            <span>✅</span>
            <span style={{ fontWeight: 600 }}>
              {editEmployee ? 'Karyawan berhasil diperbarui!' : 'Karyawan berhasil ditambahkan!'}
            </span>
          </div>
        )}

        {/* Row 1: Nama */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={labelStyle}>Nama Lengkap <span style={{ color: '#ef4444' }}>*</span></label>
          <input
            type="text" name="name" required
            defaultValue={editEmployee?.name || ''}
            placeholder="Contoh: Budi Santoso"
            style={inputStyle}
            onFocus={(e) => {
              e.target.style.borderColor = '#4f46e5';
              e.target.style.boxShadow = '0 0 0 3px rgb(79 70 229 / 0.12)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#e2e8f0';
              e.target.style.boxShadow = 'none';
            }}
          />
        </div>

        {/* Row 2: Email */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={labelStyle}>Email <span style={{ color: '#ef4444' }}>*</span></label>
          <input
            type="email" name="email" required
            defaultValue={editEmployee?.email || ''}
            placeholder="budi@perusahaan.com"
            style={inputStyle}
            onFocus={(e) => {
              e.target.style.borderColor = '#4f46e5';
              e.target.style.boxShadow = '0 0 0 3px rgb(79 70 229 / 0.12)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#e2e8f0';
              e.target.style.boxShadow = 'none';
            }}
          />
        </div>

        {/* Row 3: Gender & Status */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
          {/* Gender */}
          <div>
            <label style={labelStyle}>Jenis Kelamin <span style={{ color: '#ef4444' }}>*</span></label>
            <div style={{
              display: 'flex', gap: '0.5rem', padding: '0.4rem',
              border: '1.5px solid #e2e8f0', borderRadius: '0.625rem', background: '#f8fafc',
            }}>
              {[
                { value: 'male', label: '👨 Laki-laki' },
                { value: 'female', label: '👩 Perempuan' },
              ].map(({ value, label }) => (
                <label key={value} style={{
                  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  gap: '0.375rem', padding: '0.45rem 0.5rem',
                  borderRadius: '0.45rem', cursor: 'pointer',
                  fontSize: '0.8125rem', fontWeight: 600, color: '#475569',
                  background: editEmployee?.gender === value || (!editEmployee && value === 'male') ? 'white' : 'transparent',
                  border: editEmployee?.gender === value || (!editEmployee && value === 'male') ? '1px solid #e2e8f0' : '1px solid transparent',
                  boxShadow: editEmployee?.gender === value || (!editEmployee && value === 'male') ? '0 1px 2px rgb(0 0 0 / 0.05)' : 'none',
                  transition: 'all 0.15s ease',
                }}>
                  <input 
                    type="radio" 
                    name="gender" 
                    value={value} 
                    required 
                    defaultChecked={editEmployee ? editEmployee.gender === value : value === 'male'}
                    style={{ accentColor: '#4f46e5' }} 
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>

          {/* Status */}
          <div>
            <label style={labelStyle}>Status <span style={{ color: '#ef4444' }}>*</span></label>
            <select
              name="status" required
              defaultValue={editEmployee?.status || ''}
              style={{ ...inputStyle, cursor: 'pointer' }}
              onFocus={(e) => {
                e.target.style.borderColor = '#4f46e5';
                e.target.style.boxShadow = '0 0 0 3px rgb(79 70 229 / 0.12)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.boxShadow = 'none';
              }}
            >
              <option value="">-- Pilih Status --</option>
              <option value="active">✅ Aktif</option>
              <option value="probation">⏳ Masa Percobaan</option>
              <option value="inactive">⛔ Tidak Aktif</option>
            </select>
          </div>
        </div>

        {/* Row 4: Departemen & Jabatan (Cascading) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <label style={labelStyle}>Departemen <span style={{ color: '#ef4444' }}>*</span></label>
            <select
              name="departmentId"
              value={selectedDeptId}
              onChange={(e) => setSelectedDeptId(e.target.value)}
              style={{ ...inputStyle, cursor: 'pointer' }}
              onFocus={(e) => {
                e.target.style.borderColor = '#4f46e5';
                e.target.style.boxShadow = '0 0 0 3px rgb(79 70 229 / 0.12)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.boxShadow = 'none';
              }}
            >
              <option value="">-- Pilih Departemen --</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Jabatan <span style={{ color: '#ef4444' }}>*</span></label>
            <select
              name="positionId" required
              disabled={!selectedDeptId}
              defaultValue={editEmployee?.positionId || ''}
              style={{
                ...inputStyle,
                cursor: selectedDeptId ? 'pointer' : 'not-allowed',
                background: selectedDeptId ? 'white' : '#f8fafc',
                color: selectedDeptId ? '#0f172a' : '#94a3b8',
              }}
              onFocus={(e) => {
                if (selectedDeptId) {
                  e.target.style.borderColor = '#4f46e5';
                  e.target.style.boxShadow = '0 0 0 3px rgb(79 70 229 / 0.12)';
                }
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.boxShadow = 'none';
              }}
            >
              <option value="">
                {selectedDeptId ? '-- Pilih Jabatan --' : '(Pilih departemen dulu)'}
              </option>
              {filteredPositions.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 5: Skill (Checkbox) */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={labelStyle}>Skill</label>
          <div style={{
            padding: '0.875rem',
            border: '1.5px solid #e2e8f0',
            borderRadius: '0.625rem',
            background: '#f8fafc',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
            gap: '0.5rem',
          }}>
            {skills.length === 0 && (
              <p style={{ color: '#94a3b8', fontSize: '0.875rem', gridColumn: '1 / -1', margin: 0 }}>
                Tidak ada skill tersedia.
              </p>
            )}
            {skills.map((skill) => (
              <label key={skill.id} style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.45rem 0.625rem',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                fontSize: '0.8125rem', fontWeight: 600, color: '#475569',
                background: 'white',
                border: '1px solid #e2e8f0',
                transition: 'all 0.15s ease',
                boxShadow: '0 1px 2px rgb(0 0 0 / 0.02)',
              }}
              className="skill-label"
              >
                <input 
                  type="checkbox" 
                  name="skills" 
                  value={skill.id} 
                  defaultChecked={editEmployee ? editEmployee.skills.some((s) => s.id === skill.id) : false}
                  style={{ accentColor: '#7c3aed' }} 
                />
                {skill.name}
              </label>
            ))}
          </div>
        </div>

        {/* Row 6: Upload Foto */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={labelStyle}>Foto Profil</label>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {/* Preview */}
            <div style={{
              width: '4.5rem', height: '4.5rem', borderRadius: '9999px',
              border: '2.5px solid white',
              boxShadow: '0 4px 10px rgb(0 0 0 / 0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              overflow: 'hidden', flexShrink: 0, background: '#f1f5f9',
            }}>
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewUrl} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontSize: '1.75rem' }}>👤</span>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <input
                type="file" name="photo" accept="image/*"
                onChange={handlePhotoChange}
                style={{
                  width: '100%', fontSize: '0.8125rem', color: '#475569',
                  border: '1.5px solid #e2e8f0', borderRadius: '0.5rem',
                  padding: '0.45rem',
                  background: 'white',
                  cursor: 'pointer',
                }}
              />
              <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.375rem', margin: 0 }}>
                Format: JPG, PNG, WEBP — Maks 2MB
              </p>
            </div>
          </div>
        </div>

        {/* Submit & Cancel Buttons */}
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
          {editEmployee && (
            <button
              type="button"
              onClick={() => router.push('/')}
              style={{
                flex: 1,
                padding: '0.75rem 1.25rem',
                background: '#f1f5f9',
                color: '#475569',
                fontSize: '0.875rem',
                fontWeight: 700,
                fontFamily: 'inherit',
                border: '1px solid #cbd5e1',
                borderRadius: '0.625rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.25rem',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#e2e8f0';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#f1f5f9';
              }}
            >
              ❌ Batal
            </button>
          )}
          <button
            type="submit"
            disabled={isPending}
            style={{
              flex: 2,
              padding: '0.75rem 1.5rem',
              background: isPending 
                ? '#93c5fd' 
                : editEmployee 
                  ? 'linear-gradient(135deg, #3b82f6, #a855f7)'
                  : 'linear-gradient(135deg, #4f46e5, #7c3aed)',
              color: 'white',
              fontSize: '0.875rem',
              fontWeight: 700,
              fontFamily: 'inherit',
              border: 'none',
              borderRadius: '0.625rem',
              cursor: isPending ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              boxShadow: editEmployee 
                ? '0 4px 14px rgb(59 130 246 / 0.3)'
                : '0 4px 14px rgb(79 70 229 / 0.3)',
            }}
            onMouseEnter={(e) => {
              if (!isPending) e.currentTarget.style.opacity = '0.9';
            }}
            onMouseLeave={(e) => {
              if (!isPending) e.currentTarget.style.opacity = '1';
            }}
          >
            {isPending ? (
              <>
                <span style={{ display: 'inline-block', animation: 'spin 1.5s linear infinite' }}>⏳</span>
                Menyimpan...
              </>
            ) : (
              <>{editEmployee ? '💾 Simpan Perubahan' : '💾 Simpan Karyawan'}</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
