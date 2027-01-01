import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Seo from '@/components/seo/Seo';
import { COMPANY } from '@/lib/site';
import { Building2, Users, ShieldCheck, FileText, Split, Globe2, ClipboardCheck } from 'lucide-react';

const capabilities = [
  {
    icon: Users,
    title: 'Manage multiple artist accounts',
    text: 'Organize several artist profiles under one account instead of managing every release workflow separately.',
  },
  {
    icon: ShieldCheck,
    title: 'Delegate team access',
    text: 'Invite managers and team members with role-based permissions, including viewer, manager and admin access.',
  },
  {
    icon: ClipboardCheck,
    title: 'Coordinate release submissions',
    text: 'Prepare singles, EPs and albums through the release workflow, then follow review and delivery status from the dashboard.',
  },
  {
    icon: FileText,
    title: 'Review royalty statements',
    text: 'Access downloadable monthly PDF statements for reported periods and keep release and earnings records organized.',
  },
  {
    icon: Split,
    title: 'Coordinate royalty splits',
    text: 'Assign percentage shares to collaborators on a release and invite them to confirm their share by email.',
  },
  {
    icon: Globe2,
    title: 'Distribute approved releases worldwide',
    text: 'Approved music is delivered through MALPINOHDISTRO distribution partners to digital stores and streaming platforms in selected territories.',
  },
];

const faqs = [
  {
    question: 'Can a record label manage multiple artists?',
    answer: 'Yes. MALPINOHDISTRO supports multiple artist accounts under one login, with team invitations and role-based access.',
  },
  {
    question: 'Can label teams delegate account access?',
    answer: 'You can invite team members with viewer, manager or admin permissions so access can be assigned according to each person’s role.',
  },
  {
    question: 'Can we manage royalty splits?',
    answer: 'You can assign percentage splits to a release and invite collaborators by email to confirm their share.',
  },
  {
    question: 'How are royalties reported?',
    answer: 'Reported streams and earnings are based on statements received from stores and processed by the distribution team. Reporting follows the stores’ normal reporting cycle.',
  },
];

const Labels = () => (
  <>
    <Seo
      title="Music Distribution for Record Labels | MALPINOHdistro"
      description="Music distribution for independent record labels and managers. Manage multiple artist accounts, delegate team access, coordinate releases and review reported royalty statements with MALPINOHDISTRO."
      path="/labels"
      keywords="music distribution for record labels, record label music distribution, independent label distribution, label artist management, music label services"
      breadcrumbs={[
        { name: 'Home', path: '/' },
        { name: 'For Record Labels', path: '/labels' },
      ]}
      schemas={[
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'Music Distribution for Record Labels — MALPINOHDISTRO',
          url: `${COMPANY.url}/labels`,
          about: { '@id': `${COMPANY.url}/#organization` },
          mainEntity: {
            '@type': 'ItemList',
            name: 'Record label distribution and management capabilities',
            itemListElement: capabilities.map((item, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: item.title,
              description: item.text,
            })),
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
          })),
        },
      ]}
    />

    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-grow pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-6xl">
          <header className="text-center mb-14">
            <p className="text-xs font-semibold tracking-[0.2em] text-primary mb-3">FOR RECORD LABELS</p>
            <h1 className="text-3xl md:text-5xl font-bold mb-5">
              Music Distribution and Artist Management for Independent Record Labels
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Manage your label’s artist accounts, coordinate music releases, assign team permissions
              and review reported royalties — with worldwide digital distribution through
              MALPINOHDISTRO’s distribution partners.
            </p>
            <div className="flex flex-wrap gap-3 justify-center mt-8">
              <Link to="/auth" className="btn-primary px-6 py-3">Create a label account</Link>
              <Link to="/contact" className="px-6 py-3 rounded-lg border border-border font-medium hover:bg-secondary transition-colors">Talk to our team</Link>
            </div>
          </header>

          <section className="mb-14">
            <div className="flex items-center gap-3 mb-6">
              <Building2 className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-semibold">Tools for managing a label catalogue</h2>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {capabilities.map((item) => (
                <article key={item.title} className="glass-card p-6">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <item.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.text}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="glass-card p-6 md:p-8 mb-14">
            <h2 className="text-2xl font-semibold mb-3">A clear release and reporting workflow</h2>
            <p className="text-muted-foreground leading-relaxed mb-5">
              Submit release information and assets, complete the review process, follow delivery
              status and use processed store statements to understand reported performance. The
              dashboard brings these operational steps together while your label retains control
              of its artist relationships and catalogue.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/distribution" className="text-primary font-medium hover:underline">See how distribution works</Link>
              <Link to="/artists" className="text-primary font-medium hover:underline">Explore artist account tools</Link>
              <Link to="/pricing" className="text-primary font-medium hover:underline">Compare distribution pricing</Link>
            </div>
          </section>

          <section className="mb-14">
            <h2 className="text-2xl font-semibold mb-6">Record label distribution FAQs</h2>
            <div className="space-y-4">
              {faqs.map((faq) => (
                <article key={faq.question} className="glass-card p-6">
                  <h3 className="font-semibold mb-2">{faq.question}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="glass-panel p-8 text-center">
            <h2 className="text-2xl font-semibold mb-3">Build your label’s next release with MALPINOHDISTRO</h2>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Explore the platform, review the available plans or contact our team about your label’s workflow.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link to="/auth" className="btn-primary px-6 py-3">Get started</Link>
              <Link to="/pricing" className="px-6 py-3 rounded-lg border border-border font-medium hover:bg-secondary transition-colors">View pricing</Link>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  </>
);

export default Labels;
