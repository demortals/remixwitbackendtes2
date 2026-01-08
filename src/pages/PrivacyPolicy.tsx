import { Layout } from '@/components/Layout';
import { PageTransition } from '@/components/PageTransition';

const PrivacyPolicy = () => {
  return (
    <Layout>
      <PageTransition>
        <div className="container py-12 md:py-16">
          <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
          
          <div className="prose prose-neutral dark:prose-invert max-w-none space-y-8">
            <p className="text-muted-foreground text-lg">
              Last Updated: January 02, 2026
            </p>

            <p className="text-muted-foreground">
              At ShopFourTwenty, we are committed to protecting your privacy and ensuring the security of your personal information. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website, make a purchase, or otherwise interact with our services. By accessing or using ShopFourTwenty, you agree to the terms of this Privacy Policy.
            </p>

            <p className="text-muted-foreground">
              Please read this policy carefully. If you do not agree with the terms, please do not access or use our website.
            </p>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">1. Information We Collect</h2>
              <p className="text-muted-foreground">We may collect the following types of information:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Personal Information:</strong> Name, email address, shipping address, billing address, phone number, payment information (processed securely through third-party payment processors), and date of birth (for age verification purposes).</li>
                <li><strong>Non-Personal Information:</strong> Browser type, IP address, device information, operating system, referral URLs, pages viewed, and time spent on our site.</li>
                <li><strong>Usage Data:</strong> Information about how you interact with our website, such as products viewed, cart contents, and search queries.</li>
                <li><strong>Cookies and Tracking Technologies:</strong> We use cookies, web beacons, and similar technologies to enhance your experience, analyze site traffic, and serve targeted advertising. You can manage cookie preferences through your browser settings.</li>
              </ul>
              <p className="text-muted-foreground">
                We do not collect sensitive personal information (e.g., health data) unless voluntarily provided in customer inquiries.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">2. How We Collect Information</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Directly from you when you create an account, place an order, subscribe to our newsletter, or contact us.</li>
                <li>Automatically through cookies and analytics tools (e.g., Google Analytics).</li>
                <li>From third parties, such as payment processors, shipping carriers, or age verification services.</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">3. How We Use Your Information</h2>
              <p className="text-muted-foreground">We use your information to:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Process and fulfill orders, including shipping and payment.</li>
                <li>Verify age (must be 21+ for purchases) and comply with legal requirements.</li>
                <li>Communicate with you about orders, updates, promotions, and customer service.</li>
                <li>Improve our website, products, and services.</li>
                <li>Prevent fraud and ensure site security.</li>
                <li>Comply with legal obligations, including hemp product regulations under the 2018 Farm Bill (as amended).</li>
              </ul>
              <p className="text-muted-foreground font-medium">
                We do not sell your personal information to third parties for marketing purposes.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">4. Sharing Your Information</h2>
              <p className="text-muted-foreground">We may share your information with:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Service providers (e.g., payment processors, shipping companies, email services) who assist in operating our business and are contractually obligated to protect your data.</li>
                <li>Law enforcement or regulatory authorities if required by law.</li>
                <li>In the event of a business transfer (e.g., merger or acquisition).</li>
              </ul>
              <p className="text-muted-foreground">
                We do not share your information with unaffiliated third parties for their own marketing.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">5. Data Security</h2>
              <p className="text-muted-foreground">
                We implement reasonable security measures to protect your information, including encryption for sensitive data and secure servers. However, no method of transmission over the internet is 100% secure.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">6. Your Rights and Choices</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li><strong>Access/Update/Delete:</strong> You may request access to, correction of, or deletion of your personal information by contacting us.</li>
                <li><strong>Opt-Out:</strong> Unsubscribe from marketing emails via the link in any email or contact us.</li>
                <li><strong>Do Not Track:</strong> We do not currently respond to Do Not Track signals.</li>
                <li><strong>California Residents (CCPA/CPRA):</strong> You have rights to know, delete, and opt-out of the sale of personal information. We do not sell personal information as defined under CCPA.</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">7. Children's Privacy</h2>
              <p className="text-muted-foreground">
                Our website and products are not intended for individuals under 21 years of age. We do not knowingly collect information from children.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">8. International Users</h2>
              <p className="text-muted-foreground">
                Our website is operated from the United States. If you access it from outside the US, your information will be transferred to and processed in the US, where privacy laws may differ.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">9. Changes to This Policy</h2>
              <p className="text-muted-foreground">
                We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated effective date.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">10. Contact Us</h2>
              <p className="text-muted-foreground">
                If you have questions about this Privacy Policy, please contact us through our Contact page.
              </p>
            </section>

            <p className="text-sm text-muted-foreground border-t border-border pt-6 mt-8">
              This policy complies with applicable US laws, including the California Consumer Privacy Act (CCPA) as amended, and federal requirements for e-commerce sites selling compliant hemp-derived products.
            </p>
          </div>
        </div>
      </PageTransition>
    </Layout>
  );
};

export default PrivacyPolicy;
