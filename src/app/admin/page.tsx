import { redirect } from 'next/navigation';
export const dynamic = 'force-dynamic';

export default function AdminRootPage() {
  // Redirect stray /admin traffic to the unified login portal
  redirect('/auth/login');
}
