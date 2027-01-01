import React from 'react';
import { Helmet } from 'react-helmet-async';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const Cookies = () => (
  <>
    <Helmet>
      <title>Cookie Policy - MALPINOHDISTRO</title>
      <meta name="description" content="How MALPINOHDISTRO uses essential cookies and similar technologies, and how you can manage your choices." />
    </Helmet>
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16">
        <article className="container mx-auto px-4 max-w-4xl prose prose-slate dark:prose-invert">
          <h1>Cookie Policy</h1>
          <p><strong>Last updated: January 1, 2027</strong></p>
          <p>This Policy explains how MALPINOHDISTRO LTD uses cookies, local storage and similar technologies on its website and artist platform.</p>
          <h2>1. What are cookies?</h2>
          <p>Cookies are small files stored by your browser. Similar technologies, including local storage, may remember settings or maintain a secure session.</p>
          <h2>2. Essential technologies</h2>
          <p>Some storage is necessary to sign in, maintain your authenticated session, protect accounts, prevent abuse and keep core platform features working. These technologies cannot be disabled through an optional analytics preference without affecting the service.</p>
          <h2>3. Optional technologies</h2>
          <p>Analytics, advertising or non-essential measurement technologies may be used only if they are enabled on the platform and where required after you have given consent. We do not claim that a particular third-party analytics or advertising provider is active unless it is actually configured.</p>
          <h2>4. Your choices</h2>
          <p>You can reject optional cookies or similar technologies without rejecting essential authentication and security storage. You can also clear cookies or local storage through your browser settings. Clearing essential storage may sign you out or reset preferences. If a cookie preference control is presented, you can use it to change your choice.</p>
          <h2>5. Third parties</h2>
          <p>Our hosting, authentication, payment, email and distribution partners may use their own technologies when you interact with their services. Their use is governed by their own privacy and cookie notices.</p>
          <h2>6. Changes and contact</h2>
          <p>We may update this Policy when our technologies or legal obligations change. Questions can be sent to <a href="mailto:distribution@malpinohdistro.com.ng">distribution@malpinohdistro.com.ng</a>.</p>
          <p><strong>Review note:</strong> The actual cookies and browser storage used by the deployed site should be audited before this Policy is treated as a complete cookie inventory.</p>
        </article>
      </main>
      <Footer />
    </div>
  </>
);
export default Cookies;
