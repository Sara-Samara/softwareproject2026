import { useMutation, useQuery, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import {
  galleriesApi, reviewsApi, likesApi, followsApi,
  notificationsApi, ordersApi, collectionsApi, usersApi, activityApi,
} from '@/api/index';
import type {
  CreateReviewRequest, UpdateReviewRequest, CreateCommentRequest,
  CreateCollectionRequest, UpdateCollectionRequest, AddToCollectionRequest,
  NotificationSettings,
} from '@/types';

// ── Gallery ───────────────────────────────────────────────────────────────────
export const useGalleries = (page = 1, pageSize = 12) =>
  useQuery({
    queryKey: ['galleries', page, pageSize],
    queryFn: () => galleriesApi.getAll(page, pageSize),
  });

export const useSearchGalleries = (q: string, page = 1) =>
  useQuery({
    queryKey: ['galleries-search', q, page],
    queryFn: () => galleriesApi.search(q, page),
    enabled: q.length > 0,
  });

export const useArtistGallery = (artistId: string) =>
  useQuery({
    queryKey: ['artist-gallery', artistId],
    queryFn: () => galleriesApi.getArtistGallery(artistId),
    enabled: !!artistId,
  });

export const useArtistArtworks = (artistId: string) =>
  useQuery({
    queryKey: ['artist-artworks', artistId],
    queryFn: () => galleriesApi.getArtistArtworks(artistId),
    enabled: !!artistId,
  });

// ── Reviews ───────────────────────────────────────────────────────────────────
export const useArtworkReviews = (artworkId: string) =>
  useQuery({
    queryKey: ['reviews', artworkId],
    queryFn: () => reviewsApi.getArtworkReviews(artworkId),
    enabled: !!artworkId,
  });

export const useCreateReview = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateReviewRequest) => reviewsApi.createReview(data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['reviews', vars.artworkId] });
      Toast.show({ type: 'success', text1: 'Review submitted!' });
    },
    onError: (err: any) => {
      Toast.show({ type: 'error', text1: 'Failed', text2: err?.response?.data?.error || 'Could not submit review' });
    },
  });
};

export const useUpdateReview = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ reviewId, data }: { reviewId: string; data: UpdateReviewRequest }) =>
      reviewsApi.updateReview(reviewId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews'] });
      Toast.show({ type: 'success', text1: 'Review updated!' });
    },
  });
};

export const useDeleteReview = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reviewId: string) => reviewsApi.deleteReview(reviewId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews'] });
      Toast.show({ type: 'success', text1: 'Review deleted' });
    },
  });
};

export const useCreateComment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCommentRequest) => reviewsApi.createComment(data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['reviews', vars.artworkId] });
      Toast.show({ type: 'success', text1: 'Comment posted!' });
    },
  });
};

// ── Likes ─────────────────────────────────────────────────────────────────────
export const useLikeStatus = (artworkId: string) =>
  useQuery({
    queryKey: ['like-status', artworkId],
    queryFn: () => likesApi.getLikeStatus(artworkId),
    enabled: !!artworkId,
  });

export const useToggleLike = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (artworkId: string) => likesApi.toggleLike(artworkId),
    onSuccess: (data, artworkId) => {
      qc.setQueryData(['like-status', artworkId], data);
    },
  });
};

// ── Follows ───────────────────────────────────────────────────────────────────
export const useFollowStatus = (artistId: string) =>
  useQuery({
    queryKey: ['follow-status', artistId],
    queryFn: () => followsApi.getFollowStatus(artistId),
    enabled: !!artistId,
  });

export const useToggleFollow = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (artistId: string) => followsApi.toggleFollow(artistId),
    onSuccess: (data, artistId) => {
      qc.setQueryData(['follow-status', artistId], data);
      qc.invalidateQueries({ queryKey: ['artist-gallery', artistId] });
    },
  });
};

export const useFollowers = (userId: string) =>
  useQuery({
    queryKey: ['followers', userId],
    queryFn: () => followsApi.getFollowers(userId),
    enabled: !!userId,
  });

export const useFollowing = (userId: string) =>
  useQuery({
    queryKey: ['following', userId],
    queryFn: () => followsApi.getFollowing(userId),
    enabled: !!userId,
  });

export const useArtistStats = (artistId: string) =>
  useQuery({
    queryKey: ['artist-stats', artistId],
    queryFn: () => followsApi.getArtistStats(artistId),
    enabled: !!artistId,
  });

// ── Notifications ─────────────────────────────────────────────────────────────
export const useNotifications = () =>
  useQuery({ queryKey: ['notifications'], queryFn: () => notificationsApi.getNotifications() });

export const useUnreadCount = (enabled: boolean) =>
  useQuery({
    queryKey: ['unread-count'],
    queryFn: notificationsApi.getUnreadCount,
    enabled,
    refetchInterval: 30000,
  });

export const useMarkAsRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationsApi.markAsRead(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['unread-count'] });
    },
  });
};

export const useMarkAllAsRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationsApi.markAllAsRead,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['unread-count'] });
      Toast.show({ type: 'success', text1: 'All notifications marked as read' });
    },
  });
};

export const useDeleteNotification = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationsApi.deleteNotification(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
};

export const useNotificationSettings = () =>
  useQuery({ queryKey: ['notification-settings'], queryFn: notificationsApi.getSettings });

export const useUpdateNotificationSettings = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: NotificationSettings) => notificationsApi.updateSettings(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notification-settings'] });
      Toast.show({ type: 'success', text1: 'Settings saved!' });
    },
  });
};

// ── Orders ────────────────────────────────────────────────────────────────────
export const useMyOrders = () =>
  useQuery({ queryKey: ['my-orders'], queryFn: ordersApi.getMyOrders });

export const useOrder = (orderId: string) =>
  useQuery({
    queryKey: ['order', orderId],
    queryFn: () => ordersApi.getOrderById(orderId),
    enabled: !!orderId,
  });

// ── Collections ───────────────────────────────────────────────────────────────
export const useMyCollections = () =>
  useQuery({ queryKey: ['my-collections'], queryFn: collectionsApi.getMyCollections });

export const useCollection = (id: string) =>
  useQuery({
    queryKey: ['collection', id],
    queryFn: () => collectionsApi.getCollection(id),
    enabled: !!id,
  });

export const useCreateCollection = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCollectionRequest) => collectionsApi.createCollection(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-collections'] });
      Toast.show({ type: 'success', text1: 'Collection created!' });
    },
  });
};

export const useUpdateCollection = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCollectionRequest }) =>
      collectionsApi.updateCollection(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['collection', id] });
      qc.invalidateQueries({ queryKey: ['my-collections'] });
      Toast.show({ type: 'success', text1: 'Collection updated!' });
    },
  });
};

export const useDeleteCollection = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => collectionsApi.deleteCollection(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-collections'] });
      Toast.show({ type: 'success', text1: 'Collection deleted' });
    },
  });
};

export const useAddToCollection = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ collectionId, data }: { collectionId: string; data: AddToCollectionRequest }) =>
      collectionsApi.addToCollection(collectionId, data),
    onSuccess: (_, { collectionId }) => {
      qc.invalidateQueries({ queryKey: ['collection', collectionId] });
      qc.invalidateQueries({ queryKey: ['my-collections'] });
      Toast.show({ type: 'success', text1: 'Added to collection!' });
    },
  });
};

export const useRemoveFromCollection = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ collectionId, artworkId }: { collectionId: string; artworkId: string }) =>
      collectionsApi.removeFromCollection(collectionId, artworkId),
    onSuccess: (_, { collectionId }) => {
      qc.invalidateQueries({ queryKey: ['collection', collectionId] });
      qc.invalidateQueries({ queryKey: ['my-collections'] });
      Toast.show({ type: 'success', text1: 'Removed from collection' });
    },
  });
};

// ── Activity ──────────────────────────────────────────────────────────────────
export const useActivityFeed = () =>
  useInfiniteQuery({
    queryKey: ['activity-feed'],
    queryFn: ({ pageParam = 1 }) => activityApi.getFeed(pageParam as number),
    initialPageParam: 1,
    getNextPageParam: (last, pages) =>
      last.hasNextPage ? pages.length + 1 : undefined,
  });

// ── Users ─────────────────────────────────────────────────────────────────────
export const usePublicProfile = (userId: string) =>
  useQuery({
    queryKey: ['public-profile', userId],
    queryFn: () => usersApi.getPublicProfile(userId),
    enabled: !!userId,
  });

export const useUserBadges = (userId: string) =>
  useQuery({
    queryKey: ['user-badges', userId],
    queryFn: () => usersApi.getUserBadges(userId),
    enabled: !!userId,
  });

export const useTopArtists = (limit = 6) =>
  useQuery({
    queryKey: ['top-artists', limit],
    queryFn: () => usersApi.getTopArtists(limit),
  });
