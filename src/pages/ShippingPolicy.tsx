import { Layout } from '@/components/Layout';
import { PageTransition } from '@/components/PageTransition';
import { Package, Clock, MapPin, Shield } from 'lucide-react';

const ShippingPolicy = () => {
  return (
    <Layout>
      <PageTransition>
        <div className="container py-12 md:py-16">
          <h1 className="text-4xl font-bold mb-8">Shipping Policy</h1>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="p-6 rounded-xl border border-border bg-card">
              <Package className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">Secure Packaging</h3>
              <p className="text-sm text-muted-foreground">
                All orders are carefully packaged in discreet, unmarked boxes
              </p>
            </div>
            <div className="p-6 rounded-xl border border-border bg-card">
              <Clock className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">Fast Processing</h3>
              <p className="text-sm text-muted-foreground">
                Orders are processed within 1-2 business days
              </p>
            </div>
            <div className="p-6 rounded-xl border border-border bg-card">
              <MapPin className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">Tracking Available</h3>
              <p className="text-sm text-muted-foreground">
                Track your order every step of the way
              </p>
            </div>
            <div className="p-6 rounded-xl border border-border bg-card">
              <Shield className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">Insured Shipping</h3>
              <p className="text-sm text-muted-foreground">
                All shipments are fully insured for your peace of mind
              </p>
            </div>
          </div>

          <div className="prose prose-neutral dark:prose-invert max-w-none space-y-8">
            <p className="text-muted-foreground text-lg">
              Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">Order Processing</h2>
              <p className="text-muted-foreground">
                All orders are processed within 1-2 business days (excluding weekends and holidays) after payment confirmation. 
                Once your payment has been confirmed on the blockchain, your order will begin processing. You will receive a 
                confirmation email once your order has been shipped.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">Shipping Methods & Delivery Times</h2>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-border">
                  <thead>
                    <tr className="bg-muted">
                      <th className="border border-border p-3 text-left">Shipping Method</th>
                      <th className="border border-border p-3 text-left">Estimated Delivery</th>
                      <th className="border border-border p-3 text-left">Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-border p-3 text-muted-foreground">Standard Shipping</td>
                      <td className="border border-border p-3 text-muted-foreground">5-7 Business Days</td>
                      <td className="border border-border p-3 text-muted-foreground">$9.99</td>
                    </tr>
                    <tr>
                      <td className="border border-border p-3 text-muted-foreground">Express Shipping</td>
                      <td className="border border-border p-3 text-muted-foreground">2-3 Business Days</td>
                      <td className="border border-border p-3 text-muted-foreground">$19.99</td>
                    </tr>
                    <tr>
                      <td className="border border-border p-3 text-muted-foreground">Overnight Shipping</td>
                      <td className="border border-border p-3 text-muted-foreground">1 Business Day</td>
                      <td className="border border-border p-3 text-muted-foreground">$34.99</td>
                    </tr>
                    <tr>
                      <td className="border border-border p-3 text-muted-foreground">Free Shipping</td>
                      <td className="border border-border p-3 text-muted-foreground">7-10 Business Days</td>
                      <td className="border border-border p-3 text-muted-foreground">Orders over $100</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-sm text-muted-foreground">
                * Delivery times are estimates and may vary based on your location and carrier conditions.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">Shipping Locations</h2>
              <p className="text-muted-foreground">
                We currently ship to the following regions:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li>United States (all 50 states)</li>
                <li>Canada</li>
                <li>United Kingdom</li>
                <li>European Union countries</li>
                <li>Australia</li>
              </ul>
              <p className="text-muted-foreground">
                For international orders, please note that additional customs fees, taxes, or duties may apply upon delivery. 
                These charges are the responsibility of the recipient.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">Discreet Packaging</h2>
              <p className="text-muted-foreground">
                We understand the importance of privacy. All orders are shipped in plain, unmarked packaging with no indication 
                of the contents or our company name on the exterior. The return address will display a generic business name.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">Order Tracking</h2>
              <p className="text-muted-foreground">
                Once your order has been shipped, you will receive an email with tracking information. You can use this 
                tracking number to monitor the status of your delivery through the carrier's website.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">Lost or Damaged Packages</h2>
              <p className="text-muted-foreground">
                All shipments are insured. If your package is lost or arrives damaged, please contact us within 48 hours of 
                the expected delivery date. We will work with the carrier to resolve the issue and ensure you receive your 
                order or a full refund.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">Signature Requirement</h2>
              <p className="text-muted-foreground">
                For orders over $200, a signature may be required upon delivery. This is to ensure that your package reaches 
                you safely and securely.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-semibold">Contact Us</h2>
              <p className="text-muted-foreground">
                If you have any questions about shipping or need assistance with your order, please don't hesitate to 
                contact our customer support team through our Contact page.
              </p>
            </section>
          </div>
        </div>
      </PageTransition>
    </Layout>
  );
};

export default ShippingPolicy;
