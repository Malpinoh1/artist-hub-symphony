import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AnimatedCard from '../components/AnimatedCard';

const TermsOfService = () => (
  <div className="min-h-screen flex flex-col bg-slate-50">
    <Navbar />
    <main className="flex-grow pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-5xl">
        <AnimatedCard>
          <header className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-semibold text-slate-900 mb-3">Terms of Service</h1>
            <p className="text-slate-600">Last updated: January 1, 2027</p>
          </header>
          <article className="glass-panel p-6 md:p-8 prose prose-slate max-w-none">
            <p>These Terms govern your access to and use of MALPINOHDISTRO LTD's website, artist and label accounts, music distribution services, royalty tools and related features ("Services"). By creating an account or using the Services, you agree to these Terms. If you do not agree, do not create or use an account.</p>
            <h2>1. Eligibility and accounts</h2>
            <p>You must be legally able to enter into this agreement. If you are under the age of 18, you may use the Services only with the involvement and verifiable consent of a parent or legal guardian where permitted by law. You must provide accurate registration details, including a working email address and phone number, keep them current, protect your sign-in credentials and promptly tell us about suspected unauthorized access. Artist and label accounts must be used only for the person or organisation they represent.</p>
            <h2>2. Our services and third parties</h2>
            <p>We provide tools to submit music, artwork and metadata for review and delivery to digital service providers, and to view reporting and royalty information made available to us. Delivery, acceptance, availability, reporting schedules and payment processing can depend on third-party distributors, stores, platforms, banks and payment providers. We do not control those third parties and cannot guarantee a release date, placement, stream count or uninterrupted availability.</p>
            <h2>3. Your content and rights</h2>
            <p>You retain ownership of your music, recordings, compositions, artwork, name and other content. You confirm that you own or have obtained all rights, permissions, consents and licences needed to upload and distribute the content and to authorise the uses described here. You grant MALPINOHDISTRO LTD a limited, non-exclusive licence during the period you use the Services to host, reproduce, process, deliver, display and promote the content as reasonably necessary to provide distribution and related services, including sublicensing those rights to our distribution partners. This does not transfer ownership to us.</p>
            <h2>4. Metadata, artwork and review</h2>
            <p>You are responsible for accurate artist names, titles, credits, identifiers, artwork, explicit-content declarations, ownership information and other metadata. We may request corrections, reject or delay submissions, suspend delivery, or remove content where information is incomplete, misleading, unlawful, infringing or contrary to partner requirements. You must respond to correction requests and must not submit content you are not authorised to distribute.</p>
            <h2>5. Fees, royalties and payments</h2>
            <p>Applicable fees, subscription features, revenue shares, payment thresholds, payout schedules and other commercial terms are those clearly displayed in your account or agreed with you in writing at the time of purchase or distribution. They may differ by plan or service. We will use reasonable efforts to provide available royalty reports and process amounts due after receipt, reconciliation, applicable deductions and verification. You are responsible for accurate payout details and any taxes imposed on your income. We will not silently change the commercial terms of an existing paid transaction.</p>
            <h2>6. Acceptable use</h2>
            <p>You must not upload or distribute content that infringes intellectual-property, privacy or other rights; impersonate another person; provide fraudulent metadata or payment information; manipulate streams or reporting; use the Services for unlawful activity; interfere with platform security; or attempt to access another user's account or data. We may investigate suspected abuse and take proportionate action, including holding a submission for review or restricting an account.</p>
            <h2>7. Suspension and termination</h2>
            <p>You may request account closure by contacting us. We may suspend or terminate access where reasonably necessary for legal compliance, security, suspected fraud, partner requirements or a material breach of these Terms. We will take reasonable steps to communicate the reason where legally and operationally possible. Account closure does not remove obligations or payment adjustments that arose before closure, and takedown timing may depend on distribution partners.</p>
            <h2>8. Privacy and communications</h2>
            <p>Our collection and use of personal information is explained in our <a href="/privacy">Privacy Policy</a>. Service and security messages may be sent where needed to operate your account. Optional marketing messages require a separate choice and you can withdraw that choice at any time. Providing social profile links does not give us permission to post or message on your behalf.</p>
            <h2>9. Availability, disclaimers and liability</h2>
            <p>We use reasonable care to operate the Services but do not promise that they will always be available, error-free or compatible with every device. To the extent permitted by law, we are not responsible for indirect or consequential losses, or for acts and outages of third-party platforms outside our reasonable control. Nothing in these Terms excludes liability that cannot lawfully be excluded, including liability for fraud or applicable consumer rights.</p>
            <h2>10. Changes</h2>
            <p>We may update these Terms to reflect changes in the Services, law or business operations. We will post the updated version and revise the date above. Where a change materially affects users, we will provide notice through an appropriate channel and obtain renewed agreement where required by law.</p>
            <h2>11. Governing law and contact</h2>
            <p>These Terms are governed by the laws of the Federal Republic of Nigeria, subject to any mandatory rights available to you. Contact MALPINOHDISTRO LTD at <a href="mailto:distribution@malpinohdistro.com.ng">distribution@malpinohdistro.com.ng</a> for questions or complaints.</p>
            <p><strong>Important:</strong> This page is a general operational draft and is not a substitute for legal advice. Have a Nigerian-qualified lawyer review it before relying on it as a final contract.</p>
          </article>
        </AnimatedCard>
      </div>
    </main>
    <Footer />
  </div>
);
export default TermsOfService;
