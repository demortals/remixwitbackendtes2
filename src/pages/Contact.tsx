import { motion } from 'framer-motion';
import { MessageCircle, Shield, Clock } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';

// ============================================
// REPLACE THESE PLACEHOLDERS WITH YOUR ACTUAL LINKS
// ============================================
const TELEGRAM_GROUP_LINK = 'https://t.me/yourgroup';
const TELEGRAM_SUPPORT_LINK = 'https://t.me/yoursupportusername';
const SIGNAL_LINK = 'https://signal.me/#p/+yourphonenumber';
// ============================================

// Telegram Icon Component
const TelegramIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
  </svg>
);

// Signal Icon Component
const SignalIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 2.4c5.302 0 9.6 4.298 9.6 9.6s-4.298 9.6-9.6 9.6S2.4 17.302 2.4 12 6.698 2.4 12 2.4zm-1.2 4.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zm2.4 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zm-4.8 2.4a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zm7.2 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zm-6 2.4a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zm2.4 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zm2.4 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zm-3.6 2.4a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zm2.4 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z" />
  </svg>
);

const Contact = () => {
  return (
    <Layout>
      <section className="container py-16 md:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-xl mx-auto text-center"
        >
          {/* Header */}
          <div className="mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
              <MessageCircle className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight mb-4">
              Get Help Fast – Message Us Privately
            </h1>
            <p className="text-muted-foreground text-lg">
              Reach out through your preferred secure messaging platform
            </p>
          </div>

          {/* Contact Buttons */}
          <div className="space-y-4 mb-12">
            {/* Telegram Group */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Button
                asChild
                size="lg"
                className="w-full h-14 text-base bg-[#0088cc] hover:bg-[#0077b5] text-white"
              >
                <a
                  href={TELEGRAM_GROUP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-3"
                >
                  <TelegramIcon className="h-6 w-6" />
                  Join Our Telegram Community
                </a>
              </Button>
            </motion.div>

            {/* Telegram Support */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Button
                asChild
                size="lg"
                variant="outline"
                className="w-full h-14 text-base border-[#0088cc] text-[#0088cc] hover:bg-[#0088cc]/10"
              >
                <a
                  href={TELEGRAM_SUPPORT_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-3"
                >
                  <TelegramIcon className="h-6 w-6" />
                  Message Support on Telegram
                </a>
              </Button>
            </motion.div>

            {/* Signal Support */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Button
                asChild
                size="lg"
                variant="outline"
                className="w-full h-14 text-base border-[#3a76f0] text-[#3a76f0] hover:bg-[#3a76f0]/10"
              >
                <a
                  href={SIGNAL_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-3"
                >
                  <SignalIcon className="h-6 w-6" />
                  Message Us on Signal
                </a>
              </Button>
            </motion.div>
          </div>

          {/* Trust Message */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-secondary/50 rounded-xl p-6 md:p-8"
          >
            <div className="flex flex-col md:flex-row items-center justify-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                <span>Quick responses</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                <span>Private & secure</span>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-primary" />
                <span>No account needed</span>
              </div>
            </div>
            <p className="mt-4 text-muted-foreground">
              We respond quickly on Telegram and Signal. All conversations are private and secure. 
              No account needed to message us.
            </p>
          </motion.div>
        </motion.div>
      </section>
    </Layout>
  );
};

export default Contact;
