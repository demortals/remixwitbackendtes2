# Security Audit Report

**Date:** December 2024  
**Scope:** Full application security review  
**Status:** Critical Phase In Progress  
**Last Updated:** December 22, 2024

---

## Executive Summary

This security audit identified several vulnerabilities ranging from critical to low-risk. The application currently operates as a frontend-only store with mock authentication. The most critical issues relate to **unprotected admin access** and **lack of server-side validation**.

---

## Progress Tracker

| Phase | Status | Completed |
|-------|--------|-----------|
| Critical | ✅ Partial | 3/4 tasks |
| High | 🔄 Pending | 0/4 tasks |
| Medium | 🔄 Pending | 0/4 tasks |
| Nice-to-Have | 🔄 Pending | 0/4 tasks |

---

## 🔴 CRITICAL (Fix Immediately)

### 1. ~~Unprotected Admin Dashboard~~ ✅ FIXED
**Location:** `src/pages/Admin.tsx`, `src/App.tsx`

**Status:** ✅ Client-side protection implemented

**What was done:**
- Created `src/components/ProtectedRoute.tsx` component
- Added auth-based route protection for `/admin` and `/account` routes
- Users must be authenticated to access protected routes

**Current Code (Fixed):**
```tsx
// src/App.tsx - Now with auth check
<Route 
  path="/admin" 
  element={
    <ProtectedRoute>
      <Admin />
    </ProtectedRoute>
  } 
/>
```

**⚠️ IMPORTANT NOTE:** This is client-side protection only. For production:
1. Enable Lovable Cloud for server-side verification
2. Implement `user_roles` table with RLS policies
3. Add server-side role verification in API calls

---

### 2. No Server-Side Authentication
**Location:** `src/services/authApi.ts`, `src/contexts/AuthContext.tsx`

**Status:** 🔄 Requires Lovable Cloud

**Issue:** Authentication is entirely client-side with mock API calls. Tokens are stored in localStorage without validation.

**Risk:** 
- No real user verification
- Tokens can be forged
- No session invalidation capability

**Fix:**
1. Enable Lovable Cloud for backend infrastructure
2. Implement Supabase Auth with proper session management
3. Use secure HTTP-only cookies instead of localStorage

---

### 3. ~~Hardcoded Sensitive Data in Demo Orders~~ ✅ FIXED
**Location:** `src/pages/Admin.tsx` (lines 21-69)

**Status:** ✅ Anonymized

**What was done:**
- Replaced PII with anonymized placeholders
- Customer names: `Customer A`, `Customer B`, `Customer C`
- Email addresses: `customer-a@example.test`, etc.
- Added comment noting data should come from backend API

**Current Code (Fixed):**
```typescript
const demoOrders = [
  {
    id: 'ORD-001',
    customer: 'Customer A',
    email: 'customer-a@example.test',
    // ... anonymized data
  },
  // ...
];
```

---

## 🟠 HIGH (Fix Soon)

### 4. Client-Side Role Determination
**Location:** `src/types/auth.ts`

**Status:** 🔄 Requires Lovable Cloud

**Issue:** User type doesn't include role field, and no admin verification exists.

**Risk:** If admin checks are added client-side, they can be bypassed via browser DevTools.

**Fix:**
```sql
-- Create roles table (never store on profiles)
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    UNIQUE (user_id, role)
);

-- Security definer function
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;
```

---

### 5. Exposed Admin Link in Footer
**Location:** `src/components/Footer.tsx` (line 33)

**Status:** 🔄 Pending

**Issue:** Direct link to admin panel visible to all users.

**Fix:**
```tsx
// Only show to authenticated admins
{isAdmin && <li><Link to="/admin">Admin</Link></li>}
```

---

### 6. ~~Bitcoin Address Exposed in Client Code~~ ✅ FIXED
**Location:** `src/pages/Checkout.tsx` (line 96-98)

**Status:** ✅ Moved to environment variable

**What was done:**
- Removed hardcoded BTC address
- Now reads from `VITE_BTC_PAYMENT_ADDRESS` environment variable
- Falls back to placeholder text if not configured

**Current Code (Fixed):**
```typescript
// Payment address should be fetched from backend/environment
// DO NOT hardcode real wallet addresses in client code
const btcAddress = import.meta.env.VITE_BTC_PAYMENT_ADDRESS || 'Configure payment address';
```

---

### 7. ~~No Input Validation on Forms~~ ✅ FIXED
**Location:** Multiple files

**Status:** ✅ Validation schemas created

**What was done:**
- Created `src/lib/validations.ts` with comprehensive Zod schemas
- Schemas available for: checkout, review, login, register, contact, FAQ, product forms
- Includes email, password, name, address validation patterns
- Helper function `validateFormData` for easy integration

**Available Schemas:**
- `checkoutFormSchema` - Shipping/billing validation
- `reviewFormSchema` - Review submission validation  
- `loginFormSchema` - Login form validation
- `registerFormSchema` - Registration with password requirements
- `contactFormSchema` - Contact form validation
- `faqFormSchema` - Admin FAQ management
- `productFormSchema` - Admin product management

**⚠️ NOTE:** Schemas are created but need to be integrated into form components. This is tracked as a follow-up task.

---

## 🟡 MEDIUM (Plan to Fix)

### 8. localStorage Token Storage
**Location:** `src/services/authApi.ts`

**Status:** 🔄 Pending

**Issue:** Auth tokens stored in localStorage are vulnerable to XSS.

**Fix:** Use HTTP-only cookies set by the server, or implement token refresh with short-lived access tokens.

---

### 9. No CSRF Protection
**Location:** `src/services/authApi.ts`

**Status:** 🔄 Pending

**Issue:** API requests don't include CSRF tokens.

**Fix:** Implement CSRF tokens for state-changing operations when backend is added.

---

### 10. Zustand Stores Not Persisted Securely
**Location:** `src/store/cartStore.ts`, `src/store/faqStore.ts`

**Status:** 🔄 Pending

**Risk:** Cart tampering (price modification attacks).

**Fix:** 
1. Validate cart totals server-side before checkout
2. Don't trust client-side price calculations

---

### 11. Missing Security Headers
**Location:** Application-wide

**Status:** 🔄 Pending

**Fix:** Configure via Lovable Cloud/Supabase edge functions.

---

### 12. Placeholder Contact Links Exposed
**Location:** `src/pages/Contact.tsx` (lines 9-12)

**Status:** 🔄 Pending

**Fix:** Replace with actual links or hide contact options until configured.

---

## 🟢 LOW / Nice-to-Have

### 13. No Rate Limiting
**Status:** 🔄 Pending - Requires backend

### 14. Review Store Not Persisted
**Status:** 🔄 Pending - Requires database

### 15. No Audit Logging
**Status:** 🔄 Pending - Requires backend

### 16. External Image URLs
**Status:** 🔄 Pending

---

## Implementation Priority

### Phase 1: Critical (Week 1)
- [x] Protect admin route with auth check ✅
- [ ] Enable Lovable Cloud / Supabase Auth
- [x] Remove hardcoded demo order data with PII ✅
- [ ] Hide admin link from footer (or add auth check)

### Phase 2: High (Week 2)
- [ ] Implement `user_roles` table and RLS
- [x] Add comprehensive input validation with Zod ✅ (schemas created)
- [x] Move payment addresses to backend/env ✅
- [ ] Add server-side cart validation

### Phase 3: Medium (Week 3-4)
- [ ] Migrate to HTTP-only cookie auth
- [ ] Add CSRF protection
- [ ] Configure security headers
- [ ] Update placeholder contact links

### Phase 4: Nice-to-Have (Ongoing)
- [ ] Implement rate limiting
- [ ] Add audit logging
- [ ] Persist reviews to database
- [ ] Host images locally

---

## Files Modified in This Update

| File | Change |
|------|--------|
| `src/components/ProtectedRoute.tsx` | **NEW** - Auth-based route protection component |
| `src/lib/validations.ts` | **NEW** - Comprehensive Zod validation schemas |
| `src/App.tsx` | Updated routes to use ProtectedRoute |
| `src/pages/Admin.tsx` | Anonymized demo order data |
| `src/pages/Checkout.tsx` | Moved BTC address to env variable |

---

## Next Steps

1. **Enable Lovable Cloud** to complete server-side authentication
2. **Integrate validation schemas** into form components
3. **Hide admin footer link** for non-admin users
4. **Create `user_roles` table** with RLS policies when Cloud is enabled

---

## Backend Setup Alternatives

This section covers different backend options for implementing server-side authentication, database, and API functionality.

---

### 🟢 Beginner's Guide: What is a "Backend"?

**In plain English:** A backend is like the "brain" of your website that runs on a server (not in the user's browser). It handles:
- **User accounts** - Storing usernames, passwords, and keeping users logged in
- **Database** - Saving information like orders, products, and customer data
- **Security** - Making sure only the right people can see the right information
- **Payments** - Processing transactions securely

**Why do you need one?** Right now, this website is "frontend only" - meaning everything runs in the user's browser. This is fine for showing products, but for real user accounts and saving orders, you need a backend.

**Which option should I pick?**
- **Lovable Cloud** - Best for beginners. One click, no coding required.
- **Supabase** - Good if you want more control and don't mind some setup.
- **Firebase** - Good if you already use Google services.
- **Custom Backend** - Only for experienced developers.

---

### Option 1: Lovable Cloud (Recommended for Beginners)

Lovable Cloud is the integrated backend service that automatically provisions infrastructure without external accounts.

**Features:**
- PostgreSQL database
- Authentication system
- File storage
- Serverless edge functions

#### Step-by-Step Setup (No Coding Required)

1. **Open your project in Lovable**
2. **Look for the "Cloud" tab** in the left sidebar
3. **Click "Enable Cloud"** - that's it!
4. **Wait about 30 seconds** for everything to set up automatically
5. **You now have:**
   - A database to store your data
   - User authentication (login/signup)
   - File storage for images

**What happens next?** Once Cloud is enabled, you can ask Lovable to:
- "Add user login and signup"
- "Create a database table for orders"
- "Store product reviews in the database"

**Pros:**
- Zero configuration required
- Fully integrated with Lovable
- No external accounts needed

**Cons:**
- Tied to Lovable platform

---

### Option 2: Supabase (External)

Connect your own Supabase project for full control over your backend.

#### Step-by-Step Setup for Beginners

**Part A: Create Your Supabase Account**

1. Go to [supabase.com](https://supabase.com) in your web browser
2. Click "Start your project" (green button)
3. Sign up with your GitHub account or email
4. Click "New Project"
5. Fill in:
   - **Name:** Give your project a name (e.g., "my-store-backend")
   - **Database Password:** Create a strong password and SAVE IT somewhere safe
   - **Region:** Pick the one closest to your customers
6. Click "Create new project" and wait 2-3 minutes

**Part B: Find Your API Keys**

1. In your Supabase dashboard, click "Settings" (gear icon) in the left sidebar
2. Click "API" under "Configuration"
3. You'll see two important things:
   - **Project URL:** Looks like `https://abcdefgh.supabase.co`
   - **anon public key:** A long string starting with `eyJ...`
4. Keep this page open - you'll need these values

**Part C: Add Keys to Lovable**

1. Go back to your Lovable project
2. Click on "Settings" (gear icon)
3. Go to "Secrets"
4. Add two secrets:
   - Name: `VITE_SUPABASE_URL` → Value: (paste your Project URL)
   - Name: `VITE_SUPABASE_ANON_KEY` → Value: (paste your anon key)
5. Click Save

**Part D: Tell Lovable to Use Supabase**

Just ask Lovable in the chat:
> "Connect this project to Supabase and add user authentication"

Lovable will create the necessary files automatically.

**Technical Setup (for developers):**

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

```typescript
// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);
```

**Pros:**
- Full control over infrastructure
- Direct database access
- Extensive documentation

**Cons:**
- Requires separate account management
- Manual configuration needed

---

### Option 3: Firebase

Google's backend platform with real-time database and authentication.

#### Step-by-Step Setup for Beginners

**Part A: Create Firebase Project**

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Click "Create a project" (or "Add project")
3. Enter a project name (e.g., "my-store")
4. Disable Google Analytics (optional, makes setup simpler)
5. Click "Create project" and wait

**Part B: Enable Authentication**

1. In your Firebase console, click "Authentication" in the left menu
2. Click "Get started"
3. Click "Email/Password"
4. Toggle "Enable" to ON
5. Click "Save"

**Part C: Get Your Config Keys**

1. Click the gear icon → "Project settings"
2. Scroll down to "Your apps"
3. Click the web icon (looks like `</>`)
4. Give your app a nickname
5. Click "Register app"
6. You'll see a config object with `apiKey`, `authDomain`, etc.
7. Copy these values

**Part D: Add Keys to Lovable**

In Lovable Settings → Secrets, add:
- `VITE_FIREBASE_API_KEY` → your apiKey value
- `VITE_FIREBASE_AUTH_DOMAIN` → your authDomain value
- `VITE_FIREBASE_PROJECT_ID` → your projectId value

**Technical Setup (for developers):**

```typescript
// src/lib/firebase.ts
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
```

**Pros:**
- Real-time database sync
- Good free tier
- Google ecosystem integration

**Cons:**
- Vendor lock-in
- NoSQL only (Firestore)
- Different query patterns than SQL

---

### Option 4: Custom Backend (Advanced - Developers Only)

Roll your own backend for maximum flexibility. **Only recommended if you have programming experience.**

**What you'll need:**
- Knowledge of Node.js, Python, or another backend language
- Understanding of APIs and databases
- A hosting service (Vercel, Railway, Render, AWS, etc.)

**Technical Setup:**

```typescript
// server/index.ts
import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';

const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/auth/login', async (req, res) => {
  // Validate credentials against database
  // Return JWT token
});

app.listen(3001);
```

```env
VITE_API_URL=https://your-api.com
```

**Pros:**
- Complete control
- Any database (PostgreSQL, MySQL, MongoDB)
- Custom business logic

**Cons:**
- Requires DevOps knowledge
- Must manage hosting, scaling, security
- More development time

---

### Comparison Table

| Feature | Lovable Cloud | Supabase | Firebase | Custom |
|---------|---------------|----------|----------|--------|
| Setup Time | Minutes | 30 min | 30 min | Days |
| Skill Required | None | Basic | Basic | Advanced |
| Authentication | ✅ Built-in | ✅ Built-in | ✅ Built-in | 🔧 Manual |
| Database | PostgreSQL | PostgreSQL | Firestore | Any |
| Real-time | ✅ | ✅ | ✅ | 🔧 Manual |
| Edge Functions | ✅ | ✅ | Cloud Functions | 🔧 Manual |
| File Storage | ✅ | ✅ | ✅ | 🔧 Manual |
| Free Tier | ✅ | ✅ | ✅ | Varies |
| Vendor Lock-in | Medium | Low | High | None |

---

## Crypto Payment Setup Guide

---

### 🟢 Beginner's Guide: What is Crypto Payment?

**In plain English:** Crypto payments let customers pay with Bitcoin or other cryptocurrencies instead of credit cards. This is useful because:
- **Lower fees** - No credit card processing fees (typically 2-3%)
- **No chargebacks** - Once paid, it can't be reversed fraudulently
- **Global payments** - Works anywhere in the world instantly

**How does it work on this website?**
1. Customer adds items to cart and goes to checkout
2. Customer sees a Bitcoin wallet address and QR code
3. Customer sends the exact amount from their crypto wallet
4. A timer counts down (15 minutes) to lock in the exchange rate
5. If customer doesn't have crypto, they can buy some via MoonPay

**What do you need to set up?**
1. A Bitcoin wallet address to receive payments
2. (Optional) A MoonPay account to let customers buy crypto

---

### Bitcoin Payment Address Configuration

The BTC payment address is configured via environment variable for security. **Do NOT hardcode wallet addresses in client code.**

#### Step-by-Step Setup for Beginners (Lovable)

**What you need first:** A Bitcoin wallet address. If you don't have one:
- Use a wallet like [Coinbase](https://coinbase.com), [Blockchain.com](https://blockchain.com), or a hardware wallet like Ledger
- Find your "Receive" address - it looks like: `bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh`

**Step 1: Open Your Lovable Project Settings**
1. Open your project in Lovable
2. Click the ⚙️ gear icon (Settings) in the top right
3. Click "Secrets" in the left menu

**Step 2: Add Your Bitcoin Address**
1. Click "Add Secret"
2. In the "Name" field, type exactly: `VITE_BTC_PAYMENT_ADDRESS`
3. In the "Value" field, paste your Bitcoin wallet address
4. Click "Save"

**Step 3: That's It!**
Your website will now show your real Bitcoin address on the checkout page.

**⚠️ Important:** Never share your wallet's private key or seed phrase. The address you add here is your PUBLIC receiving address only.

---

#### Setup for Developers

**For Local Development:**
Create a `.env` file in the project root:
```env
VITE_BTC_PAYMENT_ADDRESS=your-btc-wallet-address-here
```

**For Production (Lovable):**
- Go to Project Settings → Secrets
- Add `VITE_BTC_PAYMENT_ADDRESS` with your wallet address
- The app will read it automatically

**For Self-Hosted Deployments:**
Set the environment variable in your hosting platform (Vercel, Netlify, Docker, etc.)

**Current Implementation (`src/pages/Checkout.tsx`):**
```typescript
const btcAddress = import.meta.env.VITE_BTC_PAYMENT_ADDRESS || 'Configure payment address';
```

If the environment variable is not set, users will see "Configure payment address" instead of a real wallet.

---

### Payment Timer Usage

The checkout page includes a 15-minute payment timer that starts when users reach the payment step. This creates urgency and locks in the crypto exchange rate.

#### How the Timer Works (Plain English)

1. **When customer reaches payment step:** A 15-minute countdown starts
2. **Why 15 minutes?** Crypto prices change constantly. This locks in the price so customers know exactly how much to send
3. **When timer hits 0:00:**
   - Customer sees a message "Payment window expired"
   - Timer resets to 15:00 for another try
   - In a production setup, you'd refresh the exchange rate here

#### Customizing the Timer

**To change the timer duration:**
1. Open the file `src/pages/Checkout.tsx`
2. Find the line: `const [timeLeft, setTimeLeft] = useState(15 * 60);`
3. Change `15 * 60` to your desired minutes × 60
   - For 10 minutes: `10 * 60`
   - For 20 minutes: `20 * 60`
   - For 30 minutes: `30 * 60`

**Technical Implementation (for developers):**
```typescript
// Timer state
const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 minutes in seconds

// Timer effect - only runs on payment step
useEffect(() => {
  if (currentStep !== 'payment') return;
  
  const timer = setInterval(() => {
    setTimeLeft((prev) => {
      if (prev <= 1) {
        toast.error('Payment window expired. Please try again.');
        return 15 * 60; // Reset timer
      }
      return prev - 1;
    });
  }, 1000);

  return () => clearInterval(timer);
}, [currentStep]);

// Format for display
const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};
```

---

### MoonPay Integration Setup

MoonPay allows users to purchase crypto directly if they don't have any. The current implementation uses MoonPay's hosted checkout.

#### What is MoonPay? (Plain English)

MoonPay is a service that lets people buy cryptocurrency with their credit card or bank account. If a customer wants to pay with Bitcoin but doesn't have any, they can:
1. Click "Buy Crypto" on your checkout page
2. Get redirected to MoonPay
3. Buy Bitcoin with their credit card
4. Send it to your wallet address

**Do you need it?** It's optional but helpful. Without it, only customers who already have crypto can pay.

---

#### Basic Setup (No Account Needed)

The current setup works without any MoonPay account. Customers are simply redirected to MoonPay's website.

**Current Implementation (`src/pages/Checkout.tsx`):**
```typescript
const handleBuyCrypto = () => {
  window.open(
    `https://www.moonpay.com/buy?currencyCode=USDC&baseCurrencyAmount=${orderTotal}`,
    '_blank'
  );
};
```

**To change what currency customers buy:**
Find `currencyCode=USDC` and change to:
- `currencyCode=btc` for Bitcoin
- `currencyCode=eth` for Ethereum
- `currencyCode=usdt` for Tether

---

#### Advanced Setup (With MoonPay Account)

For a branded experience with your logo and automatic payment confirmation:

**Part A: Create MoonPay Account**

1. Go to [dashboard.moonpay.com](https://dashboard.moonpay.com)
2. Click "Sign Up"
3. Complete business verification (KYB) - this takes a few days
4. Once approved, go to Developers → API Keys
5. You'll see two keys:
   - **Publishable Key** (starts with `pk_`) - Safe to use in website
   - **Secret Key** (starts with `sk_`) - Keep this private!

**Part B: Add Keys to Lovable**

1. Go to your Lovable project → Settings → Secrets
2. Add these secrets:
   - Name: `VITE_MOONPAY_API_KEY` → Value: your publishable key (pk_...)
   - Name: `MOONPAY_SECRET_KEY` → Value: your secret key (sk_...)
3. Save

**Part C: Ask Lovable to Upgrade the Integration**

In chat, tell Lovable:
> "Update the MoonPay integration to use my API key and pre-fill my wallet address"

---

#### Technical Setup (for developers)

**Environment Variables:**
```env
VITE_MOONPAY_API_KEY=pk_live_xxxxx  # Publishable key (safe for client)
MOONPAY_SECRET_KEY=sk_live_xxxxx    # Secret key (backend only!)
```

**Enhanced Implementation:**
```typescript
const handleBuyCrypto = () => {
  const moonpayUrl = new URL('https://buy.moonpay.com');
  moonpayUrl.searchParams.set('apiKey', import.meta.env.VITE_MOONPAY_API_KEY);
  moonpayUrl.searchParams.set('currencyCode', 'btc'); // or 'usdc', 'eth'
  moonpayUrl.searchParams.set('baseCurrencyAmount', orderTotal.toString());
  moonpayUrl.searchParams.set('walletAddress', btcAddress); // Pre-fill destination
  moonpayUrl.searchParams.set('redirectURL', `${window.location.origin}/order-confirmation`);
  
  window.open(moonpayUrl.toString(), '_blank');
};
```

**Webhook Setup (Backend Required):**
For automatic order confirmation, set up webhooks in MoonPay dashboard to notify your backend when payment completes.

---

#### Supported Currencies

| Code | Currency |
|------|----------|
| `btc` | Bitcoin |
| `eth` | Ethereum |
| `usdc` | USD Coin |
| `usdt` | Tether |

**MoonPay Documentation:** [docs.moonpay.com](https://docs.moonpay.com)

---

## Quick Reference: Where to Put Things

| What | Where to Add It | Name |
|------|-----------------|------|
| Bitcoin wallet address | Lovable Settings → Secrets | `VITE_BTC_PAYMENT_ADDRESS` |
| MoonPay publishable key | Lovable Settings → Secrets | `VITE_MOONPAY_API_KEY` |
| MoonPay secret key | Lovable Settings → Secrets | `MOONPAY_SECRET_KEY` |
| Supabase URL | Lovable Settings → Secrets | `VITE_SUPABASE_URL` |
| Supabase anon key | Lovable Settings → Secrets | `VITE_SUPABASE_ANON_KEY` |
| Firebase API key | Lovable Settings → Secrets | `VITE_FIREBASE_API_KEY` |

**Remember:** 
- All secrets go in Lovable Settings → Secrets (NOT in the code)
- Never commit real wallet addresses or API keys to code
- Values starting with `VITE_` are accessible in the website frontend

---

*Report generated by security audit. Review and implement fixes according to priority.*
