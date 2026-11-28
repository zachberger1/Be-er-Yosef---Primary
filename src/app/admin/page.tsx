import { createSupabaseServerClient } from '@/lib/supabase-server';

export default async function AdminDashboardPage() {
  const supabase = await createSupabaseServerClient();
  const { count: locationCount } = await supabase
    .from('locations')
    .select('*', { count: 'exact', head: true });
  const { count: publishedCount } = await supabase
    .from('locations')
    .select('*', { count: 'exact', head: true })
    .eq('show_publicly', true);

  return (
    <main className="admin-content">
      <div className="admin-page-heading">
        <div><p className="admin-eyebrow">BE&apos;ER YOSEF CONTROL CENTER</p><h1>Dashboard</h1>
          <p>Welcome back. Here&apos;s an overview of your website.</p></div>
          <span className="admin-secure-label">● Secure admin session</span>
      </div>

      <section className="admin-stat-grid" aria-label="Website statistics">
        <article className="admin-stat-card"><span>Total locations</span><strong>{locationCount ?? '—'}</strong><small>Records in Supabase</small></article>
        <article className="admin-stat-card"><span>Published locations</span><strong>{publishedCount ?? '—'}</strong><small>Visible on the public website</small></article>
        <article className="admin-stat-card"><span>Website status</span><strong className="admin-status-live">Connected</strong><small>Supabase authentication active</small></article>
      </section>

      <section className="admin-panel">
        <div><p className="admin-eyebrow">NEXT UP</p><h2>Manage your water stations</h2>
          <p>The secure dashboard foundation is in place. The next stage adds the location editor, image uploads, fundraising goals, and slideshow controls.</p></div>
          <span className="admin-panel-icon">⌖</span>
      </section>
      <p className="admin-footnote">Donation totals are intentionally not displayed until the verified Stripe donation workflow is connected.</p>
    </main>
  );
}
