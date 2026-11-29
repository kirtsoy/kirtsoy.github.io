import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { isLocalAdminAllowed } from '@/lib/adminGuard';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

export async function POST(req: NextRequest) {
  if (!isLocalAdminAllowed(req.headers)) {
    return NextResponse.json({ error: 'Forbidden in public deployment' }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'Файл не передан' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'Файл слишком большой (максимум 5 МБ)' }, { status: 400 });
    }

    const mimeExt = ALLOWED_MIME_TO_EXT[file.type];
    const origExt = path.extname(file.name).toLowerCase();
    if (!mimeExt || !ALLOWED_EXTENSIONS.has(origExt)) {
      return NextResponse.json(
        { error: 'Разрешены только изображения JPG, PNG, WebP и GIF' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const cleanName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}${mimeExt}`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, cleanName);
    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/uploads/${cleanName}`;
    return NextResponse.json({ success: true, url: publicUrl });
  } catch (error: unknown) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Ошибка загрузки файла' }, { status: 500 });
  }
}
