import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: '1.5rem',
      screens: {
        '2xl': '1400px'
      }
    },
    extend: {
      fontFamily: {
        sans: [
          'Space Grotesk',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'Noto Sans',
          'sans-serif'
        ],
        serif: [
          'Lora',
          'ui-serif',
          'Georgia',
          'Cambria',
          'Times New Roman',
          'Times',
          'serif'
        ],
        mono: [
          'Space Mono',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'Liberation Mono',
          'Courier New',
          'monospace'
        ]
      },
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))'
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))'
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))'
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))'
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))'
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))'
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))'
        },
        success: {
          DEFAULT: 'hsl(var(--success))',
          foreground: 'hsl(var(--success-foreground))'
        },
        warning: {
          DEFAULT: 'hsl(var(--warning))',
          foreground: 'hsl(var(--warning-foreground))'
        },
        sidebar: {
          DEFAULT: 'hsl(var(--sidebar-background))',
          foreground: 'hsl(var(--sidebar-foreground))',
          primary: 'hsl(var(--sidebar-primary))',
          'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
          accent: 'hsl(var(--sidebar-accent))',
          'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
          border: 'hsl(var(--sidebar-border))',
          ring: 'hsl(var(--sidebar-ring))'
        },
        glass: {
          DEFAULT: 'hsl(var(--glass-bg))',
          border: 'hsl(var(--glass-border))'
        }
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 4px)',
        sm: 'calc(var(--radius) - 8px)',
        liquid: '2rem 1rem 2.5rem 1.5rem',
        'liquid-sm': '1.5rem 0.75rem 1.75rem 1rem'
      },
      boxShadow: {
        card: 'var(--card-shadow)',
        'card-hover': 'var(--card-shadow-hover)',
        button: 'var(--button-shadow)',
        glass: 'var(--glass-shadow)',
        'glass-hover': 'var(--glass-shadow-hover)',
        glow: 'var(--glass-glow)'
      },
      backgroundImage: {
        'hero-gradient': 'var(--hero-gradient)',
        'gradient-glass': 'var(--gradient-glass)',
        'gradient-liquid': 'var(--gradient-liquid)',
        'gradient-shimmer': 'var(--gradient-shimmer)'
      },
      backdropBlur: {
        glass: 'var(--glass-blur)'
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0'
          },
          to: {
            height: 'var(--radix-accordion-content-height)'
          }
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)'
          },
          to: {
            height: '0'
          }
        },
        shimmer: {
          '0%': {
            transform: 'translateX(-100%)'
          },
          '50%': {
            transform: 'translateX(100%)'
          },
          '100%': {
            transform: 'translateX(100%)'
          }
        },
        'wave-enter': {
          '0%': {
            opacity: '0',
            transform: 'translateY(30px) scale(0.98)',
            filter: 'blur(4px)'
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0) scale(1)',
            filter: 'blur(0px)'
          }
        },
        'liquid-flow': {
          '0%, 100%': {
            transform: 'scale(1) rotate(0deg)',
            borderRadius: '30% 70% 70% 30% / 30% 30% 70% 70%'
          },
          '50%': {
            transform: 'scale(1.02) rotate(2deg)',
            borderRadius: '70% 30% 30% 70% / 70% 70% 30% 30%'
          }
        },
        'ripple-expand': {
          '0%': {
            transform: 'scale(0)',
            opacity: '0.6'
          },
          '100%': {
            transform: 'scale(4)',
            opacity: '0'
          }
        },
        'blob-morph': {
          '0%, 100%': {
            borderRadius: '2rem 1rem 2.5rem 1.5rem'
          },
          '25%': {
            borderRadius: '1.5rem 2rem 1rem 2.5rem'
          },
          '50%': {
            borderRadius: '2.5rem 1.5rem 2rem 1rem'
          },
          '75%': {
            borderRadius: '1rem 2.5rem 1.5rem 2rem'
          }
        },
        float: {
          '0%, 100%': {
            transform: 'translateY(0px)'
          },
          '50%': {
            transform: 'translateY(-10px)'
          }
        }
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        shimmer: 'shimmer 3s ease-in-out infinite',
        'wave-enter': 'wave-enter 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards',
        'liquid-flow': 'liquid-flow 8s ease-in-out infinite',
        'ripple-expand': 'ripple-expand 0.6s ease-out forwards',
        'blob-morph': 'blob-morph 4s ease-in-out infinite',
        float: 'float 3s ease-in-out infinite'
      },
      transitionTimingFunction: {
        'liquid': 'cubic-bezier(0.4, 0, 0.2, 1)'
      }
    }
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;