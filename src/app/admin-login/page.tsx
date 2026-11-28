import { signInAdmin } from '@/app/admin-actions';

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
  const { error } = await searchParams;

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <div className="admin-brand-mark">BY</div>
        <p className="admin-eyebrow">BE&apos;ER YOSEF</p>
        <h1>Admin sign in</h1>
        <p className="admin-login-intro">Sign in with your authorized administrator account.</p>

        {error && <p className="admin-form-error" role="alert">{error}</p>}

        <form action={signInAdmin} className="admin-login-form">
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="username" required />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required />
          <button type="submit">Sign in to dashboard</button>
        </form>
        <a className="admin-back-link" href="/">← Back to public website</a>
      </section>
    </main>
  );
}
