import { format, formatDistanceToNow } from 'date-fns';

export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);
};

export const formatDate = (date: string | Date): string => {
  try {
    return format(new Date(date), 'MMM d, yyyy');
  } catch {
    return '';
  }
};

export const formatRelativeTime = (date: string | Date): string => {
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  } catch {
    return '';
  }
};

export const getAvatarUrl = (name?: string | null, profilePicUrl?: string | null): string => {
  if (profilePicUrl && !profilePicUrl.includes('default-avatar')) {
    return profilePicUrl;
  }
  if (name) {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=8B5CF6&color=fff&size=128&rounded=true`;
  }
  return `https://ui-avatars.com/api/?name=U&background=8B5CF6&color=fff&size=128&rounded=true`;
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '…';
};

export const getArtworkTypeIcon = (type: string): string => {
  const icons: Record<string, string> = {
    Painting: '🎨',
    Sculpture: '🗿',
    Digital: '💻',
    Photography: '📷',
    Installation: '🏛️',
  };
  return icons[type] || '🖼️';
};

export const getBadgeConfig = (type: string) => {
  const configs: Record<string, { icon: string; label: string; color: string; bg: string }> = {
    verified: { icon: '✓', label: 'Verified', color: '#1d4ed8', bg: '#dbeafe' },
    top: { icon: '🏆', label: 'Top Artist', color: '#b45309', bg: '#fef3c7' },
    rising: { icon: '📈', label: 'Rising Star', color: '#065f46', bg: '#d1fae5' },
    popular: { icon: '🔥', label: 'Popular', color: '#c2410c', bg: '#ffedd5' },
    master: { icon: '👑', label: 'Master', color: '#6d28d9', bg: '#ede9fe' },
  };
  return configs[type] || configs.verified;
};

export const getNotificationIcon = (type: string): string => {
  const icons: Record<string, string> = {
    like: '❤️',
    follow: '👥',
    comment: '💬',
    review: '⭐',
  };
  return icons[type] || '🔔';
};

export const getActivityColor = (type: string): string => {
  const colors: Record<string, string> = {
    like: '#ef4444',
    follow: '#8b5cf6',
    comment: '#3b82f6',
    review: '#f59e0b',
  };
  return colors[type] || '#8b5cf6';
};
