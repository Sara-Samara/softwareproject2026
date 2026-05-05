import api from './axiosInstance';
import type {
  Artwork, ArtistGalleryInfo, GalleryListResponse,
  Review, CreateReviewRequest, UpdateReviewRequest, CreateCommentRequest, Comment,
  LikeResponse, FollowResponse, ArtistStats, UserProfile,
  Notification, UnreadCount,
  Order,
  Collection, CreateCollectionRequest, UpdateCollectionRequest, AddToCollectionRequest,
  TopArtist, UserPublicProfile,
  ActivityFeedResponse,
  NotificationSettings,
  DescriptionPrompt, InspirationPrompt,
} from '@/types';

// ── Galleries ─────────────────────────────────────────────────────────────────
export const galleriesApi = {
  getAll: (page = 1, pageSize = 12) =>
    api.get<GalleryListResponse>('/api/galleries', { params: { page, pageSize } }).then((r) => r.data),

  search: (q: string, page = 1, pageSize = 12) =>
    api.get<GalleryListResponse>('/api/galleries/search', { params: { q, page, pageSize } }).then((r) => r.data),

  getArtistGallery: (artistId: string) =>
    api.get<ArtistGalleryInfo>(`/api/galleries/${artistId}`).then((r) => r.data),

  getArtistArtworks: (artistId: string) =>
    api.get<Artwork[]>(`/api/galleries/${artistId}/artworks`).then((r) => r.data),
};

// ── Reviews ───────────────────────────────────────────────────────────────────
export const reviewsApi = {
  createReview: (data: CreateReviewRequest) =>
    api.post<Review>('/api/reviews', data).then((r) => r.data),

  updateReview: (reviewId: string, data: UpdateReviewRequest) =>
    api.put<Review>(`/api/reviews/${reviewId}`, data).then((r) => r.data),

  deleteReview: (reviewId: string) => api.delete(`/api/reviews/${reviewId}`),

  getArtworkReviews: (artworkId: string, page = 1, pageSize = 10) =>
    api.get<Review[]>(`/api/reviews/artwork/${artworkId}`, { params: { page, pageSize } }).then((r) => r.data),

  createComment: (data: CreateCommentRequest) =>
    api.post<Comment>('/api/reviews/comments', data).then((r) => r.data),

  deleteComment: (commentId: string) => api.delete(`/api/reviews/comments/${commentId}`),
};

// ── Likes ─────────────────────────────────────────────────────────────────────
export const likesApi = {
  toggleLike: (artworkId: string) =>
    api.post<LikeResponse>(`/api/reviews/artwork/${artworkId}/like`).then((r) => r.data),

  getLikeStatus: (artworkId: string) =>
    api.get<LikeResponse>(`/api/reviews/artwork/${artworkId}/like-status`).then((r) => r.data),
};

// ── Follows ───────────────────────────────────────────────────────────────────
export const followsApi = {
  toggleFollow: (artistId: string) =>
    api.post<FollowResponse>(`/api/reviews/follow/${artistId}`).then((r) => r.data),

  getFollowStatus: (artistId: string) =>
    api.get<FollowResponse>(`/api/reviews/follow-status/${artistId}`).then((r) => r.data),

  getFollowers: (userId: string, page = 1, pageSize = 20) =>
    api.get<UserProfile[]>(`/api/reviews/followers/${userId}`, { params: { page, pageSize } }).then((r) => r.data),

  getFollowing: (userId: string, page = 1, pageSize = 20) =>
    api.get<UserProfile[]>(`/api/reviews/following/${userId}`, { params: { page, pageSize } }).then((r) => r.data),

  getArtistStats: (artistId: string) =>
    api.get<ArtistStats>(`/api/reviews/artist/${artistId}/stats`).then((r) => r.data),
};

// ── Notifications ─────────────────────────────────────────────────────────────
export const notificationsApi = {
  getNotifications: (page = 1, pageSize = 20) =>
    api.get<Notification[]>(`/api/notifications?page=${page}&pageSize=${pageSize}`).then((r) => r.data),

  getUnreadCount: () => api.get<UnreadCount>('/api/notifications/unread-count').then((r) => r.data),

  markAsRead: (notificationId: string) => api.post(`/api/notifications/${notificationId}/read`),

  markAllAsRead: () => api.post('/api/notifications/mark-all-read'),

  deleteNotification: (notificationId: string) => api.delete(`/api/notifications/${notificationId}`),

  getSettings: () => api.get<NotificationSettings>('/api/notification-settings').then((r) => r.data),

  updateSettings: (data: NotificationSettings) =>
    api.put<NotificationSettings>('/api/notification-settings', data).then((r) => r.data),
};

// ── Orders ────────────────────────────────────────────────────────────────────
export const ordersApi = {
  createCheckoutSession: (body: {
    items: { artworkId: string; title: string; imageUrl: string; price: number; quantity: number }[];
    successUrl: string;
    cancelUrl: string;
  }) => api.post<{ sessionId: string; url: string }>('/api/orders/create-checkout-session', body).then((r) => r.data),

  createOrder: (body: { stripeSessionId: string; totalAmount: number; items: object[] }) =>
    api.post<Order>('/api/orders', body).then((r) => r.data),

  getMyOrders: () => api.get<Order[]>('/api/orders').then((r) => r.data),

  getOrderById: (orderId: string) => api.get<Order>(`/api/orders/${orderId}`).then((r) => r.data),
};

// ── Collections ───────────────────────────────────────────────────────────────
export const collectionsApi = {
  getMyCollections: () => api.get<Collection[]>('/api/collections').then((r) => r.data),

  getCollection: (id: string) => api.get<Collection>(`/api/collections/${id}`).then((r) => r.data),

  createCollection: (data: CreateCollectionRequest) =>
    api.post<Collection>('/api/collections', data).then((r) => r.data),

  updateCollection: (id: string, data: UpdateCollectionRequest) =>
    api.put<Collection>(`/api/collections/${id}`, data).then((r) => r.data),

  deleteCollection: (id: string) => api.delete(`/api/collections/${id}`),

  addToCollection: (id: string, data: AddToCollectionRequest) =>
    api.post<Collection>(`/api/collections/${id}/items`, data).then((r) => r.data),

  removeFromCollection: (id: string, artworkId: string) =>
    api.delete(`/api/collections/${id}/items/${artworkId}`),
};

// ── Users ─────────────────────────────────────────────────────────────────────
export const usersApi = {
  getPublicProfile: (userId: string) =>
    api.get<UserPublicProfile>(`/api/users/${userId}/profile`).then((r) => r.data),

  getUserBadges: (userId: string) =>
    api.get<string[]>(`/api/users/${userId}/badges`).then((r) => r.data),

  getTopArtists: (limit = 6) =>
    api.get<TopArtist[]>(`/api/users/top-artists?limit=${limit}`).then((r) => r.data),
};

// ── Activity ──────────────────────────────────────────────────────────────────
export const activityApi = {
  getFeed: (page = 1, pageSize = 20) =>
    api.get<ActivityFeedResponse>(`/api/activity/feed?page=${page}&pageSize=${pageSize}`).then((r) => r.data),
};

// ── AI ────────────────────────────────────────────────────────────────────────
export const aiApi = {
  suggestDescription: (prompt: DescriptionPrompt) =>
    api.post<{ description: string }>('/api/ai/describe-artwork', prompt).then((r) => r.data.description),

  getInspiration: (prompt: InspirationPrompt) =>
    api.post<{ ideas: string }>('/api/ai/inspire', prompt).then((r) => r.data.ideas),
};
