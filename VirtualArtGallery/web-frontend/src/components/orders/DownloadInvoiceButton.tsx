import { DocumentArrowDownIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import api from '@/api/axiosInstance';

interface DownloadInvoiceButtonProps {
  orderId: string;
}

export default function DownloadInvoiceButton({ orderId }: DownloadInvoiceButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleDownload = async () => {
    setIsLoading(true);
    try {
      const response = await api.get(`/api/orders/${orderId}/invoice`, {
        responseType: 'blob',
      });
      
      // إنشاء رابط للبيانات
      const url = window.URL.createObjectURL(response.data);
      
      // فتح في نافذة جديدة
      window.open(url, '_blank');
      
      // تنظيف الرابط بعد 5 ثواني
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 5000);
      
    } catch (error) {
      console.error('Failed to download invoice:', error);
      alert('Failed to download invoice. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={isLoading}
      className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium
                 bg-gallery-600 text-white hover:bg-gallery-700 
                 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
    >
      {isLoading ? (
        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
      ) : (
        <DocumentArrowDownIcon className="w-4 h-4" />
      )}
      View Invoice
    </button>
  );
}