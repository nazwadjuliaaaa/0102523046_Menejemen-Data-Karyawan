'use client';

import { useTransition } from 'react';
import { deleteEmployee } from './actions';

type Props = {
  employeeId: number;
  employeeName: string;
};

export default function DeleteButton({ employeeId, employeeName }: Props) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (confirm(`Hapus karyawan "${employeeName}"?\n\nTindakan ini tidak bisa dibatalkan.`)) {
      startTransition(async () => {
        try {
          await deleteEmployee(employeeId);
        } catch (error) {
          alert('Gagal menghapus karyawan.');
        }
      });
    }
  };

  return (
    <form onSubmit={handleDelete} style={{ display: 'inline-block', margin: 0 }}>
      <button
        type="submit"
        disabled={isPending}
        className="delete-btn"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.25rem',
          padding: '0.375rem 0.75rem',
          background: '#fef2f2',
          color: '#dc2626',
          fontSize: '0.8125rem',
          fontWeight: 600,
          border: '1px solid #fecaca',
          borderRadius: '0.5rem',
          cursor: isPending ? 'not-allowed' : 'pointer',
          opacity: isPending ? 0.7 : 1,
          transition: 'all 0.15s',
          fontFamily: 'inherit',
        }}
      >
        🗑️ {isPending ? 'Menghapus...' : 'Hapus'}
      </button>
    </form>
  );
}
