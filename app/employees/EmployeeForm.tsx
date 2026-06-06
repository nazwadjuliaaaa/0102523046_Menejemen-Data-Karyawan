'use client';

import { useState, useTransition, useRef } from 'react';
import { createEmployee } from './actions';

type Department = { id: number; name: string };
type Position   = { id: number; name: string; departmentId: number };
type Skill      = { id: number; name: string };

type Props = {
  departments: Department[];
  positions:   Position[];
  skills:      Skill[];
};

export default function EmployeeForm({ departments, positions, skills }: Props) {
  const [selectedDeptId, setSelectedDeptId] = useState<string>('');
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const filteredPositions = positions.filter(
    (p) => p.departmentId === parseInt(selectedDeptId)
  );

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) { setPreviewUrl(null); return; }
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
        await createEmployee(formData);
        setSuccess(true);
        setSelectedDeptId('');
        setPreviewUrl(null);
        formRef.current?.reset();
        setTimeout(() => setSuccess(false), 4000);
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
    borderRadius: '0.5rem',
    padding: '0.625rem 0.875rem',
    fontSize: '0.875rem',
    fontFamily: 'inherit',
    color: '#0f172a',
    background: 'white',
    outline: 'none',
    transition: 'border-color 0.15s, box-shadow 0.15s',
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
      borderRadius: '1rem',
      boxShadow: '0 1px 3px rgb(0 0 0 / 0.08)',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '1.25rem 1.5rem',
        borderBottom: '1px solid #f1f5f9',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        background: 'linear-gradient(to right, #eff6ff, white)',
      }}>
        <div style={{
          width: '2.25rem', height: '2.25rem', borderRadius: '0.625rem',
          background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.1rem', flexShrink: 0,
        }}>➕</div>
        <div>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
            Tambah Karyawan
          </h2>
          <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: 0 }}>
            Isi semua field yang diperlukan
          </p>
        </div>
      </div>

      {/* Form Body */}
      <form ref={formRef} onSubmit={handleSubmit} style={{ padding: '1.5rem' }}>

        {/* Alert Error */}
        {error && (
          <div style={{
            marginBottom: '1rem', padding: '0.75rem 1rem',
            background: '#fef2f2', border: '1px solid #fecaca',
            borderRadius: '0.5rem', color: '#dc2626',
            fontSize: '0.875rem', display: 'flex', gap: '0.5rem', alignItems: 'center',
          }}>
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Alert Success */}
        {success && (
          <div style={{
            marginBottom: '1rem', padding: '0.75rem 1rem',
            background: '#f0fdf4', border: '1px solid #bbf7d0',
            borderRadius: '0.5rem', color: '#16a34a',
            fontSize: '0.875rem', display: 'flex', gap: '0.5rem', alignItems: 'center',
          }}>
            <span>✅</span>
            <span>Karyawan berhasil ditambahkan!</span>
          </div>
        )}

        {/* Row 1: Nama + Email */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={labelStyle}>Nama Lengkap <span style={{ color: '#ef4444' }}>*</span></label>
            <input
              type="text" name="name" required
              placeholder="Contoh: Budi Santoso"
              style={inputStyle}
              onFocus={(e) => {
                e.target.style.borderColor = '#2563eb';
                e.target.style.boxShadow = '0 0 0 3px rgb(37 99 235 / 0.12)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
          <div>
            <label style={labelStyle}>Email <span style={{ color: '#ef4444' }}>*</span></label>
            <input
              type="email" name="email" required
              placeholder="budi@perusahaan.com"
              style={inputStyle}
              onFocus={(e) => {
                e.target.style.borderColor = '#2563eb';
                e.target.style.boxShadow = '0 0 0 3px rgb(37 99 235 / 0.12)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
        </div>

        {/* Row 2: Gender + Status */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          {/* Radio: Gender */}
          <div>
            <label style={labelStyle}>Jenis Kelamin <span style={{ color: '#ef4444' }}>*</span></label>
            <div style={{
              display: 'flex', gap: '0.75rem', padding: '0.5rem',
              border: '1.5px solid #e2e8f0', borderRadius: '0.5rem', background: '#f8fafc',
            }}>
              {[
                { value: 'male', label: '👨 Laki-laki' },
                { value: 'female', label: '👩 Perempuan' },
              ].map(({ value, label }) => (
                <label key={value} style={{
                  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  gap: '0.375rem', padding: '0.375rem 0.5rem',
                  borderRadius: '0.375rem', cursor: 'pointer',
                  fontSize: '0.875rem', fontWeight: 500, color: '#475569',
                  transition: 'background 0.15s',
                }}>
                  <input type="radio" name="gender" value={value} required style={{ accentColor: '#2563eb' }} />
                  {label}
                </label>
              ))}
            </div>
          </div>

          {/* Dropdown: Status */}
          <div>
            <label style={labelStyle}>Status <span style={{ color: '#ef4444' }}>*</span></label>
            <select
              name="status" required
              style={{ ...inputStyle, cursor: 'pointer' }}
              onFocus={(e) => {
                e.target.style.borderColor = '#2563eb';
                e.target.style.boxShadow = '0 0 0 3px rgb(37 99 235 / 0.12)';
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

        {/* Row 3: Departemen + Jabatan (Cascading) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={labelStyle}>Departemen <span style={{ color: '#ef4444' }}>*</span></label>
            <select
              name="departmentId"
              value={selectedDeptId}
              onChange={(e) => setSelectedDeptId(e.target.value)}
              style={{ ...inputStyle, cursor: 'pointer' }}
              onFocus={(e) => {
                e.target.style.borderColor = '#2563eb';
                e.target.style.boxShadow = '0 0 0 3px rgb(37 99 235 / 0.12)';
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
              style={{
                ...inputStyle,
                cursor: selectedDeptId ? 'pointer' : 'not-allowed',
                background: selectedDeptId ? 'white' : '#f1f5f9',
                color: selectedDeptId ? '#0f172a' : '#94a3b8',
              }}
              onFocus={(e) => {
                if (selectedDeptId) {
                  e.target.style.borderColor = '#2563eb';
                  e.target.style.boxShadow = '0 0 0 3px rgb(37 99 235 / 0.12)';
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

        {/* Row 4: Skill (Checkbox) */}
        <div style={{ marginBottom: '1rem' }}>
          <label style={labelStyle}>Skill</label>
          <div style={{
            padding: '0.75rem',
            border: '1.5px solid #e2e8f0',
            borderRadius: '0.5rem',
            background: '#f8fafc',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
            gap: '0.5rem',
          }}>
            {skills.length === 0 && (
              <p style={{ color: '#94a3b8', fontSize: '0.875rem', gridColumn: '1 / -1' }}>
                Tidak ada skill tersedia.
              </p>
            )}
            {skills.map((skill) => (
              <label key={skill.id} style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.375rem 0.625rem',
                borderRadius: '0.375rem',
                cursor: 'pointer',
                fontSize: '0.8125rem', fontWeight: 500, color: '#475569',
                background: 'white',
                border: '1px solid #e2e8f0',
                transition: 'border-color 0.15s',
              }}>
                <input type="checkbox" name="skills" value={skill.id} style={{ accentColor: '#7c3aed' }} />
                {skill.name}
              </label>
            ))}
          </div>
        </div>

        {/* Row 5: Upload Foto */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={labelStyle}>Foto Profil</label>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
            {/* Preview */}
            <div style={{
              width: '4rem', height: '4rem', borderRadius: '0.75rem',
              border: '2px dashed #cbd5e1',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              overflow: 'hidden', flexShrink: 0, background: '#f8fafc',
            }}>
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewUrl} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontSize: '1.5rem' }}>📷</span>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <input
                type="file" name="photo" accept="image/*"
                onChange={handlePhotoChange}
                style={{
                  width: '100%', fontSize: '0.875rem', color: '#475569',
                  border: '1.5px solid #e2e8f0', borderRadius: '0.5rem',
                  padding: '0.5rem',
                  background: 'white',
                  cursor: 'pointer',
                }}
              />
              <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.375rem' }}>
                Format: JPG, PNG, WEBP — Maks 2MB
              </p>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isPending}
          style={{
            width: '100%',
            padding: '0.75rem 1.5rem',
            background: isPending ? '#93c5fd' : 'linear-gradient(135deg, #2563eb, #7c3aed)',
            color: 'white',
            fontSize: '0.9375rem',
            fontWeight: 700,
            fontFamily: 'inherit',
            border: 'none',
            borderRadius: '0.625rem',
            cursor: isPending ? 'not-allowed' : 'pointer',
            transition: 'opacity 0.15s, transform 0.1s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            boxShadow: '0 4px 14px rgb(37 99 235 / 0.3)',
          }}
        >
          {isPending ? (
            <>
              <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>⏳</span>
              Menyimpan...
            </>
          ) : (
            <>💾 Simpan Karyawan</>
          )}
        </button>
      </form>
    </div>
  );
}
