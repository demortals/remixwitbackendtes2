// Files API hook with demo data fallback
import { useState, useCallback, useEffect } from 'react';
import { isBackendAvailable } from '@/config/api';
import { apiRequest } from '@/hooks/useApi';
import type { UploadedFile } from '@/types/auth';

// Demo files
const demoFiles: UploadedFile[] = [
  {
    id: 'file-1',
    name: 'invoice-ORD-2024-001.pdf',
    url: '/demo/invoice.pdf',
    size: 125000,
    uploadedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    orderId: 'demo-1',
  },
  {
    id: 'file-2',
    name: 'receipt-ORD-2024-002.pdf',
    url: '/demo/receipt.pdf',
    size: 89000,
    uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    orderId: 'demo-2',
  },
];

export function useFiles() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFiles = useCallback(async () => {
    if (!isBackendAvailable()) {
      setFiles(demoFiles);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest<UploadedFile[]>('/files');
      setFiles(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch files');
      setFiles(demoFiles);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  const uploadFile = useCallback(async (file: File, orderId?: string): Promise<UploadedFile> => {
    setLoading(true);
    setError(null);

    try {
      if (isBackendAvailable()) {
        const formData = new FormData();
        formData.append('file', file);
        if (orderId) formData.append('orderId', orderId);

        const response = await fetch(`${import.meta.env.VITE_API_URL}/files`, {
          method: 'POST',
          body: formData,
        });
        
        if (!response.ok) throw new Error('Upload failed');
        
        const uploaded = await response.json();
        setFiles(prev => [...prev, uploaded]);
        return uploaded;
      }
      
      // Demo mode
      const uploaded: UploadedFile = {
        id: `file-${Date.now()}`,
        name: file.name,
        url: URL.createObjectURL(file),
        size: file.size,
        uploadedAt: new Date().toISOString(),
        orderId,
      };
      setFiles(prev => [...prev, uploaded]);
      return uploaded;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload file');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteFile = useCallback(async (fileId: string) => {
    setLoading(true);
    setError(null);

    try {
      if (isBackendAvailable()) {
        await apiRequest(`/files/${fileId}`, { method: 'DELETE' });
      }
      setFiles(prev => prev.filter(f => f.id !== fileId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete file');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getFilesByOrder = useCallback((orderId: string) => {
    return files.filter(f => f.orderId === orderId);
  }, [files]);

  return { files, uploadFile, deleteFile, getFilesByOrder, refetch: fetchFiles, loading, error };
}
