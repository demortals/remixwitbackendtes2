/**
 * Maileroo Email API Configuration
 *
 * Maileroo is used for sending order confirmations and related emails.
 *
 * To configure:
 * 1. Create an account at https://maileroo.com
 * 2. Get your API key from the dashboard
 * 3. Set VITE_MAILEROO_API_KEY environment variable
 * 4. Configure your sending domain in Maileroo dashboard
 *
 * Note: Email sending should be done via a backend/edge function
 * to keep API keys secure. This config provides the structure.
 */

export interface MailerooConfig {
  apiKey: string;
  fromEmail: string;
  fromName: string;
  apiUrl: string;
}

export const MAILEROO_CONFIG: MailerooConfig = {
  apiKey: import.meta.env.VITE_MAILEROO_API_KEY || "",
  fromEmail: import.meta.env.VITE_MAILEROO_FROM_EMAIL || "orders@shopfourtwenty.com",
  fromName: import.meta.env.VITE_MAILEROO_FROM_NAME || "Shop FourTwenty",
  apiUrl: "https://smtp.maileroo.com/send",
};

export const isMailerooConfigured = (): boolean => {
  return !!MAILEROO_CONFIG.apiKey;
};

export interface OrderConfirmationEmailData {
  to: string;
  customerName: string;
  orderId: string;
  orderTotal: number;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
    variant?: string;
  }>;
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  estimatedDelivery?: string;
}

export interface ShippingUpdateEmailData {
  to: string;
  customerName: string;
  orderId: string;
  trackingNumber: string;
  carrier: string;
  trackingUrl?: string;
}

/**
 * Email template types for the system
 */
export type EmailTemplateType = "order_confirmation" | "shipping_update" | "delivery_complete" | "review_request";

/**
 * Placeholder function for sending emails
 * In production, this should call a secure backend/edge function
 */
export const sendEmail = async (
  templateType: EmailTemplateType,
  data: OrderConfirmationEmailData | ShippingUpdateEmailData,
): Promise<{ success: boolean; error?: string }> => {
  if (!isMailerooConfigured()) {
    console.warn("Maileroo is not configured. Email not sent.");
    return { success: false, error: "Email service not configured" };
  }

  // In production, this would call an edge function like:
  // const response = await fetch('/api/send-email', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ templateType, data }),
  // });

  console.log(`[Maileroo] Would send ${templateType} email to:`, data);

  // Return success for now - actual implementation requires backend
  return { success: true };
};

/**
 * Generate order confirmation email HTML
 */
export const generateOrderConfirmationHtml = (data: OrderConfirmationEmailData): string => {
  const itemsHtml = data.items
    .map(
      (item) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #eee;">
        ${item.name}${item.variant ? ` (${item.variant})` : ""}
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">
        ${item.quantity}
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">
        $${(item.price * item.quantity).toFixed(2)}
      </td>
    </tr>
  `,
    )
    .join("");

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Order Confirmation</title>
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #333; margin-bottom: 5px;">Order Confirmed!</h1>
        <p style="color: #666;">Thank you for your order, ${data.customerName}</p>
      </div>
      
      <div style="background: #f9f9f9; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
        <p style="margin: 0; color: #666;">Order ID</p>
        <p style="margin: 5px 0 0; font-size: 18px; font-weight: 600;">#${data.orderId.slice(0, 8).toUpperCase()}</p>
      </div>
      
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        <thead>
          <tr style="background: #f5f5f5;">
            <th style="padding: 12px; text-align: left;">Item</th>
            <th style="padding: 12px; text-align: center;">Qty</th>
            <th style="padding: 12px; text-align: right;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="2" style="padding: 12px; text-align: right; font-weight: 600;">Total:</td>
            <td style="padding: 12px; text-align: right; font-weight: 600; font-size: 18px;">$${data.orderTotal.toFixed(2)}</td>
          </tr>
        </tfoot>
      </table>
      
      <div style="background: #f9f9f9; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
        <h3 style="margin: 0 0 10px; color: #333;">Shipping To</h3>
        <p style="margin: 0; color: #666;">
          ${data.shippingAddress.street}<br>
          ${data.shippingAddress.city}, ${data.shippingAddress.state} ${data.shippingAddress.zip}<br>
          ${data.shippingAddress.country}
        </p>
        ${data.estimatedDelivery ? `<p style="margin: 15px 0 0; color: #333;"><strong>Estimated Delivery:</strong> ${data.estimatedDelivery}</p>` : ""}
      </div>
      
      <p style="text-align: center; color: #666; font-size: 14px;">
        Questions? Reply to this email or visit our <a href="https://shopfourtwenty.com/contact" style="color: #22c55e;">Contact Page</a>
      </p>
    </body>
    </html>
  `;
};
