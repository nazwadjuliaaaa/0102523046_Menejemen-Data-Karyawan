'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { existsSync } from 'fs';

// ─────────────────────────────────────────
// ACTION: Tambah Karyawan Baru
// ─────────────────────────────────────────
export async function createEmployee(formData: FormData) {
  const name       = (formData.get('name') as string)?.trim();
  const email      = (formData.get('email') as string)?.trim().toLowerCase();
  const gender     = formData.get('gender') as string;
  const status     = formData.get('status') as string;
  const positionIdStr = formData.get('positionId') as string;
  const skillIds   = formData.getAll('skills') as string[];
  const photo      = formData.get('photo') as File | null;

  // Validasi dasar
  if (!name || !email || !gender || !status || !positionIdStr) {
    throw new Error('Semua field wajib diisi.');
  }

  const positionId = parseInt(positionIdStr);
  if (isNaN(positionId)) {
    throw new Error('Jabatan tidak valid.');
  }

  // Handle upload foto
  let photoPath: string | null = null;
  if (photo && photo.size > 0) {
    // Validasi tipe file
    if (!photo.type.startsWith('image/')) {
      throw new Error('File harus berupa gambar.');
    }
    // Validasi ukuran (maks 2MB)
    if (photo.size > 2 * 1024 * 1024) {
      throw new Error('Ukuran foto maksimal 2MB.');
    }

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true });
    }

    const ext = photo.name.split('.').pop()?.toLowerCase() || 'jpg';
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const filepath = path.join(uploadsDir, filename);
    const bytes = await photo.arrayBuffer();
    await writeFile(filepath, Buffer.from(bytes));
    photoPath = `/uploads/${filename}`;
  }

  // Simpan ke database
  await prisma.employee.create({
    data: {
      name,
      email,
      gender,
      status,
      positionId,
      photoPath,
      skills: {
        connect: skillIds
          .map((id) => parseInt(id))
          .filter((id) => !isNaN(id))
          .map((id) => ({ id })),
      },
    },
  });

  revalidatePath('/');
}

// ─────────────────────────────────────────
// ACTION: Hapus Karyawan
// ─────────────────────────────────────────
export async function deleteEmployee(id: number) {
  await prisma.employee.delete({ where: { id } });
  revalidatePath('/');
}

// ─────────────────────────────────────────
// ACTION: Update Karyawan
// ─────────────────────────────────────────
export async function updateEmployee(id: number, formData: FormData) {
  const name       = (formData.get('name') as string)?.trim();
  const email      = (formData.get('email') as string)?.trim().toLowerCase();
  const gender     = formData.get('gender') as string;
  const status     = formData.get('status') as string;
  const positionIdStr = formData.get('positionId') as string;
  const skillIds   = formData.getAll('skills') as string[];
  const photo      = formData.get('photo') as File | null;

  // Validasi dasar
  if (!name || !email || !gender || !status || !positionIdStr) {
    throw new Error('Semua field wajib diisi.');
  }

  const positionId = parseInt(positionIdStr);
  if (isNaN(positionId)) {
    throw new Error('Jabatan tidak valid.');
  }

  // Ambil data karyawan saat ini untuk mendapatkan path foto lama
  const currentEmployee = await prisma.employee.findUnique({
    where: { id },
  });

  let photoPath = currentEmployee?.photoPath || null;

  // Handle upload foto baru jika diunggah
  if (photo && photo.size > 0) {
    if (!photo.type.startsWith('image/')) {
      throw new Error('File harus berupa gambar.');
    }
    if (photo.size > 2 * 1024 * 1024) {
      throw new Error('Ukuran foto maksimal 2MB.');
    }

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true });
    }

    const ext = photo.name.split('.').pop()?.toLowerCase() || 'jpg';
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const filepath = path.join(uploadsDir, filename);
    const bytes = await photo.arrayBuffer();
    await writeFile(filepath, Buffer.from(bytes));
    photoPath = `/uploads/${filename}`;
  }

  // Update ke database
  await prisma.employee.update({
    where: { id },
    data: {
      name,
      email,
      gender,
      status,
      positionId,
      photoPath,
      skills: {
        set: [], // Hapus semua skill lama
        connect: skillIds
          .map((id) => parseInt(id))
          .filter((id) => !isNaN(id))
          .map((id) => ({ id })), // Hubungkan dengan skill baru
      },
    },
  });

  revalidatePath('/');
}

