import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { signOutAdmin } from '@/app/admin-actions';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user || user.app_metadata?.role !== 'admin') {
    redirect('/admin-login');
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-sidebar-brand">
          <span className="admin-brand-mark admin-brand-mark-small">BY</span>
          <span><strong>Be&apos;er Yosef</strong><small>ADMINISTRATION</small></span>
        </Link>
        <nav className="admin-nav" aria-label="Admin navigation">
          <Link href="/admin" className="admin-nav-link admin-nav-active">▦ <span>Overview</span></Link>
          <Link href="/admin" className="admin-nav-link">⌖ <span>Locations</span><small>Coming next</small></Link>
          <Link href="/admin" className="admin-nav-link">▧ <span>Slideshow</span><small>Coming next</small></Link>
          <Link href="/admin" className="admin-nav-link">₪ <span>Donations</span><small>Coming next</small></Link>
          <Link href="/admin" className="admin-nav-link">⚙ <span>Settings</span><small>Coming next</small></Link>
        </nav>
        <div className="admin-sidebar-bottom">
          <Link href="/" className="admin-public-link">↗ View public website</Link>
          <form action={signOutAdmin}><button className="admin-signout" type="submit">Sign out</button></form>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <span>Administration</span>
          <span className="admin-user">{user.email}</span>
        </header>
        {children}
      </div>
    </div>
  );
}
