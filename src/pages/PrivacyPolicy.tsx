import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AnimatedCard from '../components/AnimatedCard';

const PrivacyPolicy = () => (
  <div className="min-h-screen flex flex-col bg-slate-50">
    <Navbar />
    <main className="flex-grow pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-5xl">
        <AnimatedCard>
          <header className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-semibold text-slate-900 mb-3">Privacy Policy</h1>
            <p className="text-slate-600">Last updated: January 1, 2027</p>
          </header>
          <article className="glass-panel p-6 md:p-8 prose prose-slate max-w-none">
            <p>This Privacy Policy explains how MALPINOHDISTRO LTD ("MALPINOHDISTRO", "we", "us") handles personal information when you visit our website, create an artist or label account, submit music or use our distribution and related Services.</p>
            <h2>1. Information we collect</h2>
            <ul>
              <li><strong>Registration and contact details:</strong> your name, email address, phone number, account type and any details you choose to provide.</li>
              <li><strong>Social profile links:</strong> optional Instagram, TikTok and Facebook URLs supplied in your account. We use these to identify and communicate with artists or labels when relevant; we do not access private social-account data through a URL alone.</li>
              <li><strong>Music and release information:</strong> audio files, cover artwork, track and release metadata, credits, rights information, identifiers and communications about submissions.</li>
              <li><strong>Payments and royalties:</strong> transaction references, payment status, payout details and royalty reports. Payment card or bank credentials may be handled by the relevant payment provider rather than stored directly by us.</li>
              <li><strong>Technical and usage information:</strong> device and browser information, log data, security events and interactions needed to operate, secure and improve the Services.</li>
              <li><strong>Preferences and communications:</strong> your marketing choices, consent records, support requests and service-related messages.</li>
            </ul>
            <h2>2. How we use information</h2>
            <ul>
              <li>Create and manage accounts, authenticate users and protect account security.</li>
              <li>Review, process and deliver music releases and related metadata to distribution partners.</li>
              <li>Provide royalty reporting, billing, payment reconciliation and support.</li>
              <li>Contact you about account activity, release corrections, security, service changes and support requests.</li>
              <li>Send optional marketing communications only where you have chosen to receive them.</li>
              <li>Prevent fraud, investigate misuse, meet legal obligations and improve platform reliability.</li>
            </ul>
            <h2>3. Legal bases and consent</h2>
            <p>Depending on the activity and applicable law, we process information to provide a service you request, perform an agreement, comply with legal obligations, protect legitimate interests such as platform security, or based on your consent. Optional marketing is separate from essential account and service communications. You can reject optional marketing without losing access to core distribution services.</p>
            <h2>4. When information is shared</h2>
            <p>We may share the minimum information reasonably needed with music distributors and digital service providers to deliver releases; payment and banking providers to process transactions; hosting, authentication, email and security vendors that support our platform; professional advisers; and authorities where required by law. Providers are expected to protect information and use it only for the services they perform. We do not sell personal information.</p>
            <h2>5. International processing</h2>
            <p>Some service providers or distribution partners may process information outside Nigeria. Where applicable, we take reasonable steps to ensure appropriate safeguards and protections are in place for such transfers.</p>
            <h2>6. Retention and security</h2>
            <p>We retain information for as long as needed to provide the Services, maintain release and royalty records, resolve disputes, meet legal obligations and enforce agreements. Retention periods vary by record type. We use reasonable administrative, technical and organisational safeguards, but no online system can be guaranteed completely secure.</p>
            <h2>7. Your choices and rights</h2>
            <p>Subject to applicable law, you may request access to, correction of or deletion of personal information, object to or restrict certain processing, request a copy of information, and withdraw consent where processing relies on consent. You can unsubscribe from marketing emails using the unsubscribe mechanism or contact us. Withdrawal does not affect processing that occurred before withdrawal or service messages necessary to operate your account.</p>
            <h2>8. Children</h2>
            <p>Our Services are intended for people legally able to enter into the relevant agreements. We do not knowingly seek personal information from children without required parent or guardian involvement. Contact us if you believe a child has provided information inappropriately.</p>
            <h2>9. Cookies and similar technologies</h2>
            <p>We use essential storage and similar technologies for authentication, security and core platform functions. Optional analytics or advertising technologies, if enabled, should be controlled through the cookie preference interface and are not required to create an account. See our <a href="/cookies">Cookie Policy</a>.</p>
            <h2>10. Changes and contact</h2>
            <p>We may update this Policy and will post the new version and date here. For privacy questions or requests, contact MALPINOHDISTRO LTD at <a href="mailto:distribution@malpinohdistro.com.ng">distribution@malpinohdistro.com.ng</a>.</p>
            <p><strong>Review note:</strong> This is a practical draft based on the platform features currently described. It should be reviewed by a Nigerian privacy lawyer or data-protection professional before being treated as a final compliance document.</p>
          </article>
        </AnimatedCard>
      </div>
    </main>
    <Footer />
  </div>
);
export default PrivacyPolicy;
