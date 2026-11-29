import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { isLocalAdminAllowed } from '@/lib/adminGuard';

export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const reqHeaders = await headers();
  if (!isLocalAdminAllowed(reqHeaders)) {
    notFound();
  }

  return <>{children}</>;
}
