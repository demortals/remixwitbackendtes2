import { useState, useCallback, useRef, useEffect } from 'react';
import {
  createOxaPayInvoice,
  checkOxaPayInvoiceStatus,
  isOxaPayConfigured,
  type OxaPayInvoice,
  type OxaPayInvoiceStatus,
  type CreateOxaPayInvoiceParams,
} from '@/config/oxapay';

export interface UseOxaPayCheckoutReturn {
  invoice: OxaPayInvoice | null;
  status: OxaPayInvoiceStatus | null;
  isCreating: boolean;
  isPolling: boolean;
  error: string | null;
  isConfigured: boolean;
  createAndOpenCheckout: (params: CreateOxaPayInvoiceParams) => Promise<OxaPayInvoice | null>;
  checkStatus: (trackId: string) => Promise<OxaPayInvoiceStatus | null>;
  startPolling: (trackId: string, onStatusChange?: (status: OxaPayInvoiceStatus) => void) => void;
  stopPolling: () => void;
  reset: () => void;
}

export const useOxaPayCheckout = (): UseOxaPayCheckoutReturn => {
  const [invoice, setInvoice] = useState<OxaPayInvoice | null>(null);
  const [status, setStatus] = useState<OxaPayInvoiceStatus | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isConfigured = isOxaPayConfigured();

  // Clean up polling on unmount
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);

  const createAndOpenCheckout = useCallback(async (
    params: CreateOxaPayInvoiceParams
  ): Promise<OxaPayInvoice | null> => {
    setIsCreating(true);
    setError(null);

    try {
      const newInvoice = await createOxaPayInvoice(params);

      if (!newInvoice) {
        setError('Failed to create payment invoice');
        return null;
      }

      setInvoice(newInvoice);
      setStatus('waiting');

      // Open payment page in new tab
      window.open(newInvoice.paymentUrl, '_blank');

      return newInvoice;
    } catch (err) {
      setError('An error occurred while creating the payment');
      console.error('OxaPay checkout error:', err);
      return null;
    } finally {
      setIsCreating(false);
    }
  }, []);

  const checkStatus = useCallback(async (
    trackId: string
  ): Promise<OxaPayInvoiceStatus | null> => {
    try {
      const invoiceStatus = await checkOxaPayInvoiceStatus(trackId);
      if (invoiceStatus) {
        setStatus(invoiceStatus);
      }
      return invoiceStatus;
    } catch (err) {
      console.error('Status check error:', err);
      return null;
    }
  }, []);

  const startPolling = useCallback((
    trackId: string,
    onStatusChange?: (status: OxaPayInvoiceStatus) => void
  ) => {
    // Stop any existing polling
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }

    setIsPolling(true);

    // Poll every 10 seconds
    pollingIntervalRef.current = setInterval(async () => {
      const currentStatus = await checkOxaPayInvoiceStatus(trackId);
      
      if (currentStatus) {
        setStatus(currentStatus);
        onStatusChange?.(currentStatus);

        // Stop polling on final states
        if (['paid', 'expired', 'failed'].includes(currentStatus)) {
          if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current);
            pollingIntervalRef.current = null;
          }
          setIsPolling(false);
        }
      }
    }, 10000);
  }, []);

  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    setIsPolling(false);
  }, []);

  const reset = useCallback(() => {
    stopPolling();
    setInvoice(null);
    setStatus(null);
    setError(null);
    setIsCreating(false);
  }, [stopPolling]);

  return {
    invoice,
    status,
    isCreating,
    isPolling,
    error,
    isConfigured,
    createAndOpenCheckout,
    checkStatus,
    startPolling,
    stopPolling,
    reset,
  };
};
