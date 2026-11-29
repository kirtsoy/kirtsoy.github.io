import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { isLocalAdminAllowed } from '@/lib/adminGuard';

export async function POST(req: NextRequest) {
  if (!isLocalAdminAllowed(req.headers)) {
    return NextResponse.json({ error: 'Forbidden in public deployment' }, { status: 403 });
  }

  try {
    const data = await req.json();
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return NextResponse.json({ error: 'Invalid profile payload' }, { status: 400 });
    }

    const filePath = path.join(process.cwd(), 'src', 'data', 'myProfile.ts');
    const fileContent = `import { ProfileData } from '@/types/profile';

export const myProfile: ProfileData = ${JSON.stringify(data, null, 2)};
`;

    fs.writeFileSync(filePath, fileContent, 'utf-8');
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('Save error:', error);
    return NextResponse.json({ error: 'Failed to save profile' }, { status: 500 });
  }
}
