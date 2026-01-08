import { useState, useCallback } from 'react';
import { btcpayService, BTCPayInvoice, CreateInvoiceParams } from '@/services/btcpayService';
import { useToast } from '@/hooks/use-toast';

interface UseBTCPayCheckoutReturn {
  invoice: BTCPayInvoice | null;
  isCreating: boolean;
  isPolling: boolean;
  error: string | null;
  createAndOpenCheckout: (params: CreateInvoiceParams) => Promise<BTCPayInvoice | null>;
  checkInvoiceStatus: (invoiceId: string) => Promise<BTCPayInvoice | null>;
  startPolling: (invoiceId: string, onStatusChange?: (status: string) => void) => void;
  stopPolling: () => void;
  reset: () => void;
}

export function useBTCPayCheckout(): UseBTCPayCheckoutReturn {
  const [invoice, setInvoice] = useState<BTCPayInvoice | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  const createAndOpenCheckout = useCallback(async (params: CreateInvoiceParams): Promise<BTCPayInvoice | null> => {
    if (!btcpayService.isConfigured()) {
      const errorMsg = 'BTCPay Server is not configured. Please check your settings.';
      setError(errorMsg);
      toast({
        title: 'Payment Error',
        description: errorMsg,
        variant: 'destructive',
      });
      return null;
    }

    setIsCreating(true);
    setError(null);

    try {
      const newInvoice = await btcpayService.createInvoice(params);
      setInvoice(newInvoice);
      
      // Open checkout in new window
      btcpayService.openCheckout(newInvoice.id);
      
      toast({
        title: 'Invoice Created',
        description: 'A new payment window has opened. Complete your payment there.',
      });

      return newInvoice;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to create invoice';
      setError(errorMsg);
      toast({
        title: 'Payment Error',
        description: errorMsg,
        variant: 'destructive',
      });
      return null;
    } finally {
      setIsCreating(false);
    }
  }, [toast]);

  const checkInvoiceStatus = useCallback(async (invoiceId: string): Promise<BTCPayInvoice | null> => {
    try {
      const updatedInvoice = await btcpayService.getInvoice(invoiceId);
      setInvoice(updatedInvoice);
      return updatedInvoice;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to check invoice status';
      setError(errorMsg);
      return null;
    }
  }, []);

  const startPolling = useCallback((invoiceId: string, onStatusChange?: (status: string) => void) => {
    if (pollingInterval) {
      clearInterval(pollingInterval);
    }

    setIsPolling(true);
    let lastStatus = '';

    const interval = setInterval(async () => {
      const updatedInvoice = await checkInvoiceStatus(invoiceId);
      
      if (updatedInvoice && updatedInvoice.status !== lastStatus) {
        lastStatus = updatedInvoice.status;
        onStatusChange?.(updatedInvoice.status);

        // Stop polling on terminal states
        if (['Settled', 'Complete', 'Expired', 'Invalid'].includes(updatedInvoice.status)) {
          clearInterval(interval);
          setIsPolling(false);
          setPollingInterval(null);

          if (updatedInvoice.status === 'Settled' || updatedInvoice.status === 'Complete') {
            toast({
              title: 'Payment Complete!',
              description: 'Your crypto payment has been confirmed.',
            });
          } else if (updatedInvoice.status === 'Expired') {
            toast({
              title: 'Invoice Expired',
              description: 'The payment window has expired. Please try again.',
              variant: 'destructive',
            });
          }
        }
      }
    }, 5000); // Poll every 5 seconds

    setPollingInterval(interval);
  }, [pollingInterval, checkInvoiceStatus, toast]);

  const stopPolling = useCallback(() => {
    if (pollingInterval) {
      clearInterval(pollingInterval);
      setPollingInterval(null);
    }
    setIsPolling(false);
  }, [pollingInterval]);

  const reset = useCallback(() => {
    stopPolling();
    setInvoice(null);
    setError(null);
    setIsCreating(false);
  }, [stopPolling]);

  return {
    invoice,
    isCreating,
    isPolling,
    error,
    createAndOpenCheckout,
    checkInvoiceStatus,
    startPolling,
    stopPolling,
    reset,
  };
}
