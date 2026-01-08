# Shop FourTwenty - Hemp E-Commerce Store

A fully self-hostable e-commerce storefront for hemp products built with React, TypeScript, and Tailwind CSS.

## Features

- 🛍️ Product catalog with categories, subcategories, and filtering
- 🛒 Shopping cart with persistent state (Zustand)
- 👤 Customer authentication (login/register)
- 📦 Order tracking and management
- 💰 **OxaPay crypto payments** (primary payment processor)
- ₿ BTCPay Server support (optional, self-hosted)
- 📧 Maileroo email integration for order confirmations
- 🚚 EasyPost shipping integration
- 🌙 Dark/light theme support
- 📱 Fully responsive design
- 🏆 Rewards points system (ready for integration)
- 🔒 Age verification gate

---

## Quick Start

### 1. Clone and Install

```bash
git clone <your-repo>
cd shopfourtwenty
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
# Edit .env.local with your API keys
```

### 3. Run Development Server

```bash
npm run dev
```

---

## Integration Setup Guide

### 🪙 OxaPay (Crypto Payments) - REQUIRED

OxaPay is the primary payment processor for cryptocurrency payments.

1. **Create account** at [https://oxapay.com/](https://oxapay.com/)
2. **Get Merchant API Key** from your OxaPay dashboard
3. **Configure webhook URL** in OxaPay dashboard settings
4. **Update `.env.local`:**

```env
VITE_OXAPAY_MERCHANT_KEY=your-merchant-key
VITE_OXAPAY_SANDBOX=true  # Set to false for production
VITE_OXAPAY_RETURN_URL=https://your-domain.com/order-confirmation
```

5. **Set webhook URL** in OxaPay dashboard to:
   `https://your-domain.com/api/oxapay/callback`

### 📧 Maileroo (Email) - RECOMMENDED

For order confirmations, shipping updates, and customer notifications.

1. **Create account** at [https://maileroo.com/](https://maileroo.com/)
2. **Verify your sending domain** in Maileroo dashboard
3. **Get API key** from dashboard
4. **Create backend edge function** to send emails securely
5. **Update `.env.local`:**

```env
MAILEROO_API_KEY=your-maileroo-api-key  # Backend only
MAILEROO_FROM_EMAIL=orders@yoursite.com
MAILEROO_FROM_NAME=Shop Four Twenty
```

⚠️ **Security:** Email API calls should be made from backend edge functions, not frontend.

### 🚚 EasyPost (Shipping) - OPTIONAL

For real-time shipping rates and label generation.

1. **Create account** at [https://www.easypost.com/](https://www.easypost.com/)
2. **Get API key** from EasyPost dashboard
3. **Create backend edge function** for shipping API calls
4. **Update `.env.local`:**

```env
EASYPOST_API_KEY=your-easypost-api-key  # Backend only
```

⚠️ **Security:** Shipping API calls should be made from backend edge functions.

### ₿ BTCPay Server (Optional)

Only needed if using self-hosted Bitcoin payments instead of OxaPay.

1. **Set up BTCPay Server** (self-hosted or use hosted instance)
2. **Create store** and get Store ID
3. **Generate API key** with invoice permissions
4. **Update `.env.local`:**

```env
VITE_BTCPAY_URL=https://your-btcpay-instance.com
VITE_BTCPAY_STORE_ID=your-store-id
BTCPAY_API_KEY=your-api-key  # Backend only
BTCPAY_WEBHOOK_SECRET=your-webhook-secret  # Backend only
```

### 🗄️ PostgreSQL Database

For production, set up a PostgreSQL database:

1. **Create PostgreSQL database** (local, AWS RDS, Supabase, etc.)
2. **Run schema migrations** from `src/config/database.ts`
3. **Configure connection** (backend only):

```env
DATABASE_URL=postgresql://user:password@host:5432/shopfourtwenty
# OR individual settings:
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=shopfourtwenty
PG_USER=your-database-user
PG_PASSWORD=your-database-password
```

---

## Database Schema

The database schema is defined in `src/config/database.ts`. Key tables:

| Table | Purpose |
|-------|---------|
| `users` | Customer accounts and authentication |
| `products` | Product catalog with variants |
| `product_variants` | Size/flavor variants with stock |
| `orders` | Order records with status tracking |
| `order_items` | Individual items in orders |
| `reviews` | Product reviews and ratings |
| `coupons` | Discount codes and promotions |
| `reward_points` | Customer loyalty points |
| `reward_transactions` | Points earning/redemption history |
| `shipping_rates` | Configured shipping options |
| `wholesale_accounts` | Wholesale customer accounts |

---

## Security Checklist

Before deploying to production:

- [ ] All API keys moved to backend edge functions
- [ ] Database credentials only accessible server-side
- [ ] HTTPS enabled for all URLs
- [ ] Webhook secrets properly validated
- [ ] Admin routes protected with role verification
- [ ] Rate limiting configured on API endpoints
- [ ] Age verification enabled
- [ ] Sensitive data encrypted at rest

---

## Project Structure

```
src/
├── assets/          # Images, logos
├── components/      # Reusable UI components
│   └── ui/          # shadcn/ui components
├── config/          # API configurations
├── contexts/        # React contexts (auth)
├── hooks/           # Custom React hooks
├── lib/             # Utilities
├── pages/           # Route pages
├── services/        # API services
├── store/           # Zustand stores
└── types/           # TypeScript types
```

---

## Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

---

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, shadcn/ui
- **State**: Zustand (cart, products), React Context (auth)
- **Routing**: React Router v6
- **Animations**: Framer Motion
- **3D**: Three.js, React Three Fiber

---

## Deployment

### Option 1: Lovable Publish

Click "Publish" in Lovable to deploy instantly.

### Option 2: Self-Hosted VPS

1. Build the project: `npm run build`
2. Upload `dist/` folder to your server
3. Configure Nginx/Apache for SPA routing
4. Set up SSL with Let's Encrypt
5. Configure backend edge functions for API keys

### Option 3: Vercel/Netlify

1. Connect your GitHub repository
2. Set environment variables in dashboard
3. Deploy automatically on push

---

## Environment Variables Reference

| Variable | Description | Required | Security |
|----------|-------------|----------|----------|
| `VITE_OXAPAY_MERCHANT_KEY` | OxaPay merchant API key | Yes | Frontend OK |
| `VITE_OXAPAY_SANDBOX` | Enable sandbox mode | Yes | Frontend OK |
| `VITE_OXAPAY_RETURN_URL` | Post-payment redirect URL | Yes | Frontend OK |
| `OXAPAY_CALLBACK_URL` | Webhook callback URL | Yes | Backend only |
| `MAILEROO_API_KEY` | Maileroo email API key | Recommended | Backend only |
| `EASYPOST_API_KEY` | EasyPost shipping API key | Optional | Backend only |
| `BTCPAY_API_KEY` | BTCPay Server API key | Optional | Backend only |
| `DATABASE_URL` | PostgreSQL connection string | Production | Backend only |

---

## Support

- **Documentation**: See `docs/` folder
- **Issues**: Open a GitHub issue

---

## License

MIT
