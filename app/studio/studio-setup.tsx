import Link from 'next/link';

const steps = [
  {
    title: 'Create a Sanity project',
    body: 'Sign in at sanity.io/manage and create a free project with a dataset named production. Copy the Project ID from the project settings.',
  },
  {
    title: 'Allow your site to read content (CORS)',
    body: 'In the project settings open API, then CORS origins. Add http://localhost:3000 and https://snithwork64.vercel.app.',
  },
  {
    title: 'Add environment variables',
    body: 'Set NEXT_PUBLIC_SANITY_PROJECT_ID to your Project ID in .env.local and in Vercel. NEXT_PUBLIC_SANITY_DATASET is optional and defaults to production.',
  },
  {
    title: 'Restart and reload this page',
    body: 'Restart the local dev server (or redeploy on Vercel), then open /studio again. This setup page is replaced by the Studio.',
  },
  {
    title: 'Connect publishing to rebuilds',
    body: 'In Vercel create a Deploy Hook for the main branch. Paste its URL into Sanity at sanity.io/manage under API, Webhooks, with the trigger set to publish. Each publish then rebuilds the site.',
  },
];

const styles = {
  main: {
    minHeight: '100vh',
    background: '#0B0C0E',
    color: '#F4F1EA',
    padding: '48px 24px',
    fontFamily: 'ui-sans-serif, system-ui, sans-serif',
  },
  wrap: { maxWidth: 720, margin: '0 auto' },
  kicker: { color: '#FFB000', fontSize: 13, letterSpacing: '0.12em', textTransform: 'uppercase' as const, margin: 0 },
  h1: { fontSize: 32, lineHeight: 1.15, margin: '12px 0 8px' },
  lead: { color: '#B9B4A8', margin: '0 0 32px', lineHeight: 1.6 },
  ol: { listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 16 },
  li: { border: '1px solid #26282C', background: '#131416', borderRadius: 10, padding: '16px 20px' },
  h2: { fontSize: 17, margin: '0 0 6px' },
  p: { margin: 0, color: '#B9B4A8', lineHeight: 1.6, fontSize: 15 },
  code: { color: '#FFB000', fontFamily: 'ui-monospace, monospace', fontSize: 14 },
  back: { display: 'inline-block', marginTop: 32, color: '#FFB000', textDecoration: 'none', fontWeight: 600 },
};

export function StudioSetup() {
  return (
    <main style={styles.main}>
      <div style={styles.wrap}>
        <p style={styles.kicker}>Studio setup</p>
        <h1 style={styles.h1}>Connect Sanity to turn on the Studio</h1>
        <p style={styles.lead}>
          The site is running on its built-in sample catalog. Finish these steps once and the full editor opens here,
          so you can add products, upload photos, and change the hero without touching code.
        </p>
        <ol style={styles.ol}>
          {steps.map((step, index) => (
            <li key={step.title} style={styles.li}>
              <h2 style={styles.h2}>
                <span style={styles.code}>{index + 1}.</span> {step.title}
              </h2>
              <p style={styles.p}>{step.body}</p>
            </li>
          ))}
        </ol>
        <Link href="/" style={styles.back}>
          Back to the site
        </Link>
      </div>
    </main>
  );
}
