import { Layout } from '@/components/Layout';
import { PageTransition } from '@/components/PageTransition';

const Terms = () => {
  return (
    <Layout>
      <PageTransition>
        <div className="container py-12 md:py-16">
          <h1 className="text-4xl font-bold mb-8">Terms of Service</h1>
          
          <div className="prose prose-neutral dark:prose-invert max-w-none space-y-8">
            <p className="text-muted-foreground text-lg">
              Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">1. Acceptance of Terms</h2>
              <p className="text-muted-foreground">
                By accessing and using this website, you accept and agree to be bound by the terms and provision of this agreement. 
                If you do not agree to abide by these terms, please do not use this service.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">2. Age Requirement</h2>
              <p className="text-muted-foreground">
                You must be at least 21 years of age to access and use this website. By using this website, you represent and 
                warrant that you are at least 21 years old. We reserve the right to terminate your access if we believe you 
                have misrepresented your age.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">3. Products and Services</h2>
              <p className="text-muted-foreground">
                All products displayed on this website are subject to availability. We reserve the right to discontinue any 
                product at any time. Prices for our products are subject to change without notice. We reserve the right to 
                refuse any order you place with us.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">4. Payment Terms</h2>
              <p className="text-muted-foreground">
                We accept cryptocurrency payments including Bitcoin, Lightning Network, and USDC. All payments are final once 
                confirmed on the blockchain. Due to the nature of cryptocurrency transactions, refunds will be processed in 
                the same currency used for the original purchase.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">5. Intellectual Property</h2>
              <p className="text-muted-foreground">
                All content included on this website, such as text, graphics, logos, images, and software, is the property of 
                ShopFourTwenty or its content suppliers and is protected by international copyright laws. The compilation of all 
                content on this site is the exclusive property of ShopFourTwenty.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">6. User Conduct</h2>
              <p className="text-muted-foreground">
                You agree not to use the website for any unlawful purpose or any purpose prohibited under this clause. You 
                agree not to use the website in any way that could damage the website, services, or general business of ShopFourTwenty.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">7. Privacy Policy</h2>
              <p className="text-muted-foreground">
                Your use of this website is also governed by our Privacy Policy. Please review our Privacy Policy, which also 
                governs the site and informs users of our data collection practices.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">8. Limitation of Liability</h2>
              <p className="text-muted-foreground">
                ShopFourTwenty shall not be liable for any indirect, incidental, special, consequential, or punitive damages, 
                including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting 
                from your access to or use of or inability to access or use the website.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">9. Governing Law</h2>
              <p className="text-muted-foreground">
                These Terms shall be governed and construed in accordance with applicable laws, without regard to its conflict 
                of law provisions. Our failure to enforce any right or provision of these Terms will not be considered a waiver 
                of those rights.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">10. Changes to Terms</h2>
              <p className="text-muted-foreground">
                We reserve the right, at our sole discretion, to modify or replace these Terms at any time. By continuing to 
                access or use our website after those revisions become effective, you agree to be bound by the revised terms.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">11. Contact Information</h2>
              <p className="text-muted-foreground">
                If you have any questions about these Terms, please contact us through our Contact page.
              </p>
            </section>
          </div>
        </div>
      </PageTransition>
    </Layout>
  );
};

export default Terms;
