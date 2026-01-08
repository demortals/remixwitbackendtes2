import { z } from 'zod';

/**
 * Validation schemas for form inputs
 * Using Zod for runtime type checking and input sanitization
 */

// Common patterns
const sanitizeString = (val: string) => val.trim();

// Email validation
export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .email('Please enter a valid email address')
  .max(255, 'Email must be less than 255 characters');

// Password validation
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be less than 128 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

// Name validation
export const nameSchema = z
  .string()
  .trim()
  .max(100, 'Name must be less than 100 characters')
  .regex(/^[a-zA-Z\s\-']*$/, 'Name can only contain letters, spaces, hyphens, and apostrophes')
  .optional();

// Address validation
export const addressSchema = z
  .string()
  .trim()
  .max(500, 'Address must be less than 500 characters')
  .optional();

// Checkout form validation
export const checkoutFormSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, 'First name is required')
    .max(100, 'First name must be less than 100 characters'),
  lastName: z
    .string()
    .trim()
    .max(100, 'Last name must be less than 100 characters')
    .optional()
    .or(z.literal('')),
  email: emailSchema,
  address: z
    .string()
    .trim()
    .min(1, 'Shipping address is required')
    .max(500, 'Address must be less than 500 characters'),
  city: z
    .string()
    .trim()
    .max(100, 'City must be less than 100 characters')
    .optional()
    .or(z.literal('')),
  country: z
    .string()
    .trim()
    .max(100, 'Country must be less than 100 characters')
    .optional()
    .or(z.literal('')),
  postalCode: z
    .string()
    .trim()
    .max(20, 'Postal code must be less than 20 characters')
    .optional()
    .or(z.literal('')),
  notes: z
    .string()
    .trim()
    .max(1000, 'Notes must be less than 1000 characters')
    .optional()
    .or(z.literal('')),
});

export type CheckoutFormData = z.infer<typeof checkoutFormSchema>;

// Review form validation
export const reviewFormSchema = z.object({
  author: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters'),
  rating: z
    .number()
    .min(1, 'Rating must be at least 1')
    .max(5, 'Rating must be at most 5'),
  comment: z
    .string()
    .trim()
    .min(10, 'Review must be at least 10 characters')
    .max(1000, 'Review must be less than 1000 characters'),
  productId: z.string().optional(),
});

export type ReviewFormData = z.infer<typeof reviewFormSchema>;

// Login form validation
export const loginFormSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export type LoginFormData = z.infer<typeof loginFormSchema>;

// Registration form validation
export const registerFormSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    firstName: nameSchema,
    lastName: nameSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type RegisterFormData = z.infer<typeof registerFormSchema>;

// Contact form validation
export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters'),
  email: emailSchema,
  subject: z
    .string()
    .trim()
    .min(1, 'Subject is required')
    .max(200, 'Subject must be less than 200 characters'),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters')
    .max(2000, 'Message must be less than 2000 characters'),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;

// FAQ form validation (admin)
export const faqFormSchema = z.object({
  question: z
    .string()
    .trim()
    .min(5, 'Question must be at least 5 characters')
    .max(500, 'Question must be less than 500 characters'),
  answer: z
    .string()
    .trim()
    .min(10, 'Answer must be at least 10 characters')
    .max(2000, 'Answer must be less than 2000 characters'),
});

export type FAQFormData = z.infer<typeof faqFormSchema>;

// Product form validation (admin)
export const productFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Product name is required')
    .max(200, 'Product name must be less than 200 characters'),
  description: z
    .string()
    .trim()
    .max(2000, 'Description must be less than 2000 characters')
    .optional()
    .or(z.literal('')),
  price: z
    .number()
    .positive('Price must be greater than 0')
    .max(999999, 'Price must be less than 1,000,000'),
  originalPrice: z
    .number()
    .positive('Original price must be greater than 0')
    .max(999999, 'Original price must be less than 1,000,000')
    .optional(),
  category: z
    .string()
    .trim()
    .max(100, 'Category must be less than 100 characters')
    .optional()
    .or(z.literal('')),
  image: z
    .string()
    .url('Please enter a valid URL')
    .optional()
    .or(z.literal('')),
  variants: z
    .string()
    .trim()
    .max(500, 'Variants must be less than 500 characters')
    .optional()
    .or(z.literal('')),
});

export type ProductFormData = z.infer<typeof productFormSchema>;

// Helper function to validate form data
export function validateFormData<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: Record<string, string> } {
  const result = schema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  }
  
  const errors: Record<string, string> = {};
  result.error.errors.forEach((err) => {
    const path = err.path.join('.');
    if (path && !errors[path]) {
      errors[path] = err.message;
    }
  });
  
  return { success: false, errors };
}
