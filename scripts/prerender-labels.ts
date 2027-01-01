import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const outputDirectory = resolve(process.cwd(), 'dist/labels');
await mkdir(outputDirectory, { recursive: true });

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0A0A0A">
  <title>Music Distribution for Record Labels | MALPINOHDISTRO</title>
  <meta name="description" content="Music distribution for independent record labels and managers. Manage multiple artist accounts, delegate team access, coordinate releases and review reported royalty statements with MALPINOHDISTRO.">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
  <link rel="canonical" href="https://www.malpinohdistro.com.ng/labels">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="MALPINOHDISTRO">
  <meta property="og:title" content="Music Distribution for Record Labels | MALPINOHDISTRO">
  <meta property="og:description" content="Manage label artists, coordinate releases, assign team permissions and review reported royalty statements.">
  <meta property="og:url" content="https://www.malpinohdistro.com.ng/labels">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Music Distribution for Record Labels | MALPINOHDISTRO">
  <meta name="twitter:description" content="Manage label artists, coordinate releases, assign team permissions and review reported royalty statements.">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Music Distribution for Record Labels | MALPINOHDISTRO",
    "url": "https://www.malpinohdistro.com.ng/labels",
    "description": "Music distribution and catalogue management information for independent record labels.",
    "about": {"@type":"Organization","name":"MALPINOHDISTRO","url":"https://www.malpinohdistro.com.ng/"}
  }
  </script>
  <style>
    body{margin:0;background:#0a0a0a;color:#f5f5f5;font:16px/1.65 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
    main{max-width:1080px;margin:auto;padding:56px 24px 80px}
    a{color:#b9a2ff}header{max-width:850px;margin:0 auto 56px;text-align:center}
    .eyebrow{font-size:12px;letter-spacing:.2em;font-weight:700;color:#b9a2ff}
    h1{font-size:clamp(2rem,5vw,3.5rem);line-height:1.12;margin:16px 0}
    h2{font-size:1.7rem;line-height:1.25;margin-top:0}
    h3{font-size:1.1rem;margin-bottom:8px}
    .lead{font-size:1.15rem;color:#c7c7c7}
    .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px;margin:24px 0 56px}
    article,section.panel{border:1px solid #333;border-radius:14px;padding:22px;background:#121212}
    article p,.muted{color:#c7c7c7}
    .links{display:flex;flex-wrap:wrap;gap:18px;margin-top:22px}
    footer{border-top:1px solid #333;padding-top:24px;color:#aaa}
  </style>
</head>
<body>
  <main>
    <header>
      <p class="eyebrow">FOR INDEPENDENT RECORD LABELS</p>
      <h1>Music Distribution and Artist Management for Independent Record Labels</h1>
      <p class="lead">Manage your label’s artist accounts, coordinate music releases, assign team permissions and review reported royalties — with worldwide digital distribution through MALPINOHDISTRO’s distribution partners.</p>
      <p class="links" style="justify-content:center"><a href="/auth">Create a label account</a><a href="/contact">Talk to our team</a></p>
    </header>
    <section>
      <h2>Tools for managing a label catalogue</h2>
      <div class="grid">
        <article><h3>Manage multiple artist accounts</h3><p>Organize several artist profiles under one account instead of managing every release workflow separately.</p></article>
        <article><h3>Delegate team access</h3><p>Invite managers and team members with role-based permissions, including viewer, manager and admin access.</p></article>
        <article><h3>Coordinate release submissions</h3><p>Prepare singles, EPs and albums through the release workflow, then follow review and delivery status from the dashboard.</p></article>
        <article><h3>Review royalty statements</h3><p>Access downloadable monthly PDF statements for reported periods and keep release and earnings records organized.</p></article>
        <article><h3>Coordinate royalty splits</h3><p>Assign percentage shares to collaborators on a release and invite them to confirm their share by email.</p></article>
        <article><h3>Distribute approved releases worldwide</h3><p>Approved music is delivered through MALPINOHDISTRO distribution partners to digital stores and streaming platforms in selected territories.</p></article>
      </div>
    </section>
    <section class="panel">
      <h2>A clear release and reporting workflow</h2>
      <p class="muted">Submit release information and assets, complete the review process, follow delivery status and use processed store statements to understand reported performance. The dashboard brings these operational steps together while your label retains control of its artist relationships and catalogue.</p>
      <nav class="links" aria-label="Related pages"><a href="/distribution">How music distribution works</a><a href="/artists">Artist account tools</a><a href="/pricing">Distribution pricing</a></nav>
    </section>
    <section style="margin-top:56px">
      <h2>Record label distribution FAQs</h2>
      <article><h3>Can a record label manage multiple artists?</h3><p>Yes. MALPINOHDISTRO supports multiple artist accounts under one login, with team invitations and role-based access.</p></article>
      <article style="margin-top:14px"><h3>Can label teams delegate account access?</h3><p>You can invite team members with viewer, manager or admin permissions so access can be assigned according to each person’s role.</p></article>
      <article style="margin-top:14px"><h3>Can we manage royalty splits?</h3><p>You can assign percentage splits to a release and invite collaborators by email to confirm their share.</p></article>
      <article style="margin-top:14px"><h3>How are royalties reported?</h3><p>Reported streams and earnings are based on statements received from stores and processed by the distribution team. Reporting follows the stores’ normal reporting cycle.</p></article>
    </section>
    <section class="panel" style="margin-top:56px;text-align:center">
      <h2>Build your label’s next release with MALPINOHDISTRO</h2>
      <p class="muted">Explore the platform, review the available plans or contact our team about your label’s workflow.</p>
      <nav class="links" style="justify-content:center"><a href="/auth">Get started</a><a href="/pricing">View pricing</a></nav>
    </section>
    <footer style="margin-top:56px"><p><strong>MALPINOHDISTRO</strong> — Global music distribution for independent artists and record labels.</p><p><a href="/">Home</a> · <a href="/about">About</a> · <a href="/contact">Contact</a> · <a href="/privacy">Privacy</a></p></footer>
  </main>
</body>
</html>`;

await writeFile(resolve(outputDirectory, 'index.html'), html, 'utf8');
console.log('Prerendered SEO landing page: /labels');
