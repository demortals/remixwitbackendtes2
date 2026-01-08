import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  order: number;
}

interface FAQStore {
  faqs: FAQ[];
  addFaq: (faq: Omit<FAQ, 'id' | 'order'>) => void;
  updateFaq: (id: string, updates: Partial<Omit<FAQ, 'id'>>) => void;
  removeFaq: (id: string) => void;
  reorderFaqs: (startIndex: number, endIndex: number) => void;
}

const initialFaqs: FAQ[] = [
  {
    id: '1',
    question: 'What payment methods do you accept?',
    answer: 'We accept cryptocurrency payments including Bitcoin, Ethereum, USDT, Litecoin, and more. Pay with crypto and save 5% on all orders!',
    order: 0,
  },
  {
    id: '2',
    question: 'How long does shipping take?',
    answer: 'Standard shipping takes 5-7 business days within the US. Express shipping (2-3 business days) and overnight options are available at checkout. International orders typically take 10-14 business days depending on destination.',
    order: 1,
  },
  {
    id: '3',
    question: 'Do you require a signature for delivery?',
    answer: 'No signature is required for standard deliveries. All packages are shipped discreetly with no branding or product descriptions on the exterior. For high-value orders over $200, we recommend selecting signature confirmation at checkout for added security.',
    order: 2,
  },
  {
    id: '4',
    question: 'What is your return policy?',
    answer: 'We offer a 30-day return policy for all unused items in their original packaging. Due to the nature of our products, opened items cannot be returned unless defective. Contact our support team to initiate a return.',
    order: 3,
  },
  {
    id: '5',
    question: 'Do you ship to all states?',
    answer: 'We ship to most US states where hemp-derived products are legal. Some states have restrictions on certain cannabinoids. If your state has restrictions, you\'ll be notified at checkout. We currently do not ship to Idaho, Kansas, Nebraska, or South Dakota.',
    order: 4,
  },
  {
    id: '6',
    question: 'Do you offer international shipping?',
    answer: 'Yes, we ship to select countries where hemp products are legal. International shipping costs and delivery times (10-21 business days) vary by location. Import duties and taxes are the responsibility of the customer.',
    order: 5,
  },
  {
    id: '7',
    question: 'How can I track my order?',
    answer: 'Once your order ships, you\'ll receive an email with a tracking number. You can track your package on our website using the Track Order page, or directly on the carrier\'s website (USPS, UPS, or FedEx).',
    order: 6,
  },
  {
    id: '8',
    question: 'What if my package is lost or damaged?',
    answer: 'If your package is lost in transit or arrives damaged, contact us within 7 days of the expected delivery date. We\'ll work with the carrier to resolve the issue and will reship or refund your order at no additional cost.',
    order: 7,
  },
  {
    id: '9',
    question: 'How do I buy crypto to make a payment?',
    answer: 'We offer several easy ways to buy crypto! You can instantly purchase Bitcoin or USDC using your credit card or Apple Pay through our integrated payment widget, find a Bitcoin ATM near you, or use apps like Cash App or Venmo. Visit our "How to Buy Crypto" page for step-by-step guidance.',
    order: 8,
  },
  {
    id: '10',
    question: 'Are your products lab tested?',
    answer: 'Yes! All our products are third-party lab tested for potency and purity. Lab results (COAs) are available on each product page when applicable. We ensure all products contain less than 0.3% Delta-9 THC, making them Farm Bill compliant.',
    order: 9,
  },
];

export const useFaqStore = create<FAQStore>()(
  persist(
    (set) => ({
      faqs: initialFaqs,
      addFaq: (faq) =>
        set((state) => ({
          faqs: [
            ...state.faqs,
            {
              ...faq,
              id: Date.now().toString(),
              order: state.faqs.length,
            },
          ],
        })),
      updateFaq: (id, updates) =>
        set((state) => ({
          faqs: state.faqs.map((faq) =>
            faq.id === id ? { ...faq, ...updates } : faq
          ),
        })),
      removeFaq: (id) =>
        set((state) => ({
          faqs: state.faqs
            .filter((faq) => faq.id !== id)
            .map((faq, index) => ({ ...faq, order: index })),
        })),
      reorderFaqs: (startIndex, endIndex) =>
        set((state) => {
          const result = Array.from(state.faqs).sort((a, b) => a.order - b.order);
          const [removed] = result.splice(startIndex, 1);
          result.splice(endIndex, 0, removed);
          return {
            faqs: result.map((faq, index) => ({ ...faq, order: index })),
          };
        }),
    }),
    {
      name: 'faq-storage',
    }
  )
);
