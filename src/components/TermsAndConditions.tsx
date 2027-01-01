import { ScrollArea } from '@/components/ui/scroll-area';

export function TermsAndConditions() {
  return (
    <ScrollArea className="h-[400px] w-full rounded-md border p-4">
      <div className="space-y-4 text-sm">
        <h2 className="text-xl font-bold">MALPINOHDISTRO LTD – MUSIC DISTRIBUTION TERMS</h2>
        <p className="text-muted-foreground">Last updated: January 1, 2027</p>
        <p>These terms apply to music and release submissions made through MALPINOHDISTRO. By submitting a release, you confirm that you have read and agree to these terms and the platform's full Terms of Service and Privacy Policy.</p>
        <h3 className="font-semibold text-base">1. Eligibility and account information</h3>
        <p>You must be legally able to enter into this agreement and provide accurate account, contact, artist, label and payout information. Keep your details updated and protect your account credentials.</p>
        <h3 className="font-semibold text-base">2. Ownership and permissions</h3>
        <p>You retain ownership of your music and artwork. You confirm that you own or have all necessary rights, licences, consents and permissions to distribute every recording, composition, sample, performance, image, name and other material in your submission. You authorise MALPINOHDISTRO to process and deliver the content to distribution partners solely to provide the requested services.</p>
        <h3 className="font-semibold text-base">3. Accurate metadata and artwork</h3>
        <p>You are responsible for complete and accurate titles, artist names, featured artists, songwriter and producer credits, explicit-content declarations, identifiers, artwork and rights information. Artwork and metadata must meet the requirements communicated by MALPINOHDISTRO and its distribution partners.</p>
        <h3 className="font-semibold text-base">4. Review and corrections</h3>
        <p>Every release may be reviewed before delivery. MALPINOHDISTRO may return a submission for correction, reject it, or pause delivery where information is missing, inconsistent, misleading, infringing or not compliant with partner requirements. You must make requested corrections and resubmit the release for review. Resubmission does not guarantee approval or a particular release date.</p>
        <h3 className="font-semibold text-base">5. Fees, royalties and payments</h3>
        <p>Applicable fees, subscriptions, revenue shares, payout schedules, thresholds and deductions are those displayed in your account or separately agreed in writing for your plan or release. Royalty information depends on reports received from distribution partners and may be adjusted when corrected reports arrive. You must keep payout details accurate and are responsible for applicable taxes.</p>
        <h3 className="font-semibold text-base">6. Prohibited content and activity</h3>
        <p>You must not submit content that infringes rights, contains unauthorised samples, impersonates another artist, uses false credits or identifiers, manipulates streams, or violates applicable law or partner policies. You must not attempt to manipulate royalty reporting or platform systems.</p>
        <h3 className="font-semibold text-base">7. Takedowns and termination</h3>
        <p>You may request a takedown or account closure. Processing times depend on distribution partners. MALPINOHDISTRO may suspend or remove content where reasonably necessary for legal, rights, security, fraud or partner-compliance reasons. Outstanding amounts remain subject to reconciliation, verification and applicable payment terms.</p>
        <h3 className="font-semibold text-base">8. Privacy and communication</h3>
        <p>Personal information is handled as described in the Privacy Policy. Essential service and security messages may be sent to manage your account and releases. Optional marketing communications are controlled separately and are not required to use distribution services.</p>
        <h3 className="font-semibold text-base">9. Contact</h3>
        <p>Questions about these terms or a release submission can be sent to distribution@malpinohdistro.com.ng.</p>
        <p className="text-muted-foreground">The full Terms of Service and Privacy Policy apply in addition to these release-specific terms. This summary should be reviewed by qualified Nigerian legal counsel before being relied on as a final contract.</p>
      </div>
    </ScrollArea>
  );
}
