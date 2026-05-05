// ── Auth ──────────────────────────────────────────────────────────────────────
export type UserType = 'Artist' | 'Visitor';

export interface UserProfile {
  id: string;
  email: string;
  displayName?: string;
  userType: UserType;
  galleryName?: string;
  bio?: string;
  profilePicUrl?: string;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiry: string;
  user: UserProfile;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  displayName: string;
  userType: UserType;
  galleryName?: string;
}

export interface UpdateProfileRequest {
  displayName?: string;
  galleryName?: string;
  bio?: string;
}

// ── Artworks ──────────────────────────────────────────────────────────────────
export type ArtworkType = 'Painting' | 'Sculpture' | 'Digital' | 'Photography' | 'Installation';

export interface Artwork {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  artistId: string;
  artistName?: string;
  dimensions?: string;
  materials?: string;
  year?: number;
  price?: number;
  artworkType: ArtworkType;
  isPublished: boolean;
  positionX: number;
  positionY: number;
  positionZ: number;
  rotationX: number;
  rotationY: number;
  rotationZ: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateArtworkRequest {
  title: string;
  description?: string;
  dimensions?: string;
  materials?: string;
  year?: number;
  price?: number;
  artworkType: ArtworkType;
}

export interface UpdateArtworkRequest {
  title?: string;
  description?: string;
  dimensions?: string;
  materials?: string;
  year?: number;
  price?: number;
  artworkType?: ArtworkType;
  isPublished?: boolean;
}

// ── Galleries ─────────────────────────────────────────────────────────────────
export interface ArtworkPreview {
  id: string;
  title: string;
  imageUrl: string;
}

export interface ArtistGalleryInfo {
  artistId: string;
  displayName?: string;
  galleryName?: string;
  bio?: string;
  profilePicUrl?: string;
  artworkCount: number;
  featuredArtworks: ArtworkPreview[];
}

export interface GalleryListResponse {
  galleries: ArtistGalleryInfo[];
  totalCount: number;
  page: number;
  pageSize: number;
}

// ── Reviews & Likes ───────────────────────────────────────────────────────────
export interface Review {
  id: string;
  artworkId: string;
  artworkTitle: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment?: string;
  commentsCount: number;
  isApproved: boolean;
  createdAt: string;
  updatedAt?: string;
  comments: Comment[];
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  repliesCount: number;
  createdAt: string;
  updatedAt?: string;
  replies: Comment[];
}

export interface CreateReviewRequest {
  artworkId: string;
  rating: number;
  comment?: string;
}

export interface UpdateReviewRequest {
  rating: number;
  comment?: string;
}

export interface CreateCommentRequest {
  artworkId?: string;
  reviewId?: string;
  parentCommentId?: string;
  content: string;
}

export interface LikeResponse {
  isLiked: boolean;
  likesCount: number;
}

export interface FollowResponse {
  isFollowing: boolean;
  followersCount: number;
  followingCount: number;
}

export interface ArtistStats {
  artistId: string;
  artistName: string;
  totalArtworks: number;
  totalLikes: number;
  totalFollowers: number;
  averageRating: number;
  totalReviews: number;
  totalViews: number;
  topArtworks: ArtworkStats[];
}

export interface ArtworkStats {
  artworkId: string;
  title: string;
  imageUrl: string;
  likesCount: number;
  viewsCount: number;
  reviewsCount: number;
  averageRating: number;
  createdAt: string;
}

// ── Notifications ─────────────────────────────────────────────────────────────
export interface Notification {
  id: string;
  type: string;
  triggeredByUserId?: string;
  triggeredByName?: string;
  entityId?: string;
  entityTitle?: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface UnreadCount {
  count: number;
}

// ── Activity ──────────────────────────────────────────────────────────────────
export interface Activity {
  id: string;
  type: string;
  actorId?: string;
  actorName?: string;
  actorAvatar?: string;
  entityId?: string;
  entityTitle?: string;
  entityImage?: string;
  message?: string;
  createdAt: string;
}

export interface ActivityFeedResponse {
  activities: Activity[];
  totalCount: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
}

// ── Orders & Cart ─────────────────────────────────────────────────────────────
export interface CartItem {
  artworkId: string;
  title: string;
  imageUrl: string;
  artistName: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  stripeSessionId: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  completedAt?: string;
  items: OrderItem[];
}

export interface OrderItem {
  id: string;
  artworkId: string;
  title: string;
  imageUrl: string;
  artistName: string;
  price: number;
  quantity: number;
}

export interface CheckoutRequest {
  items: CartItem[];
  successUrl: string;
  cancelUrl: string;
}

export interface CheckoutResponse {
  sessionId: string;
  url: string;
}

// ── Collections ───────────────────────────────────────────────────────────────
export interface Collection {
  id: string;
  name: string;
  description?: string;
  isPublic: boolean;
  coverImageUrl?: string;
  itemCount: number;
  createdAt: string;
  items: CollectionItem[];
}

export interface CollectionItem {
  id: string;
  artworkId: string;
  title: string;
  imageUrl: string;
  artistName: string;
  addedAt: string;
}

export interface CreateCollectionRequest {
  name: string;
  description?: string;
  isPublic: boolean;
}

export interface UpdateCollectionRequest {
  name?: string;
  description?: string;
  isPublic?: boolean;
}

export interface AddToCollectionRequest {
  artworkId: string;
}

// ── Search ────────────────────────────────────────────────────────────────────
export interface SearchFilters {
  query?: string;
  minPrice?: number;
  maxPrice?: number;
  artworkType?: string;
  sortBy?: string;
  page?: number;
  pageSize?: number;
}

export interface SearchResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

// ── AI ────────────────────────────────────────────────────────────────────────
export interface DescriptionPrompt {
  title: string;
  artworkType: string;
  materials?: string;
  additionalContext?: string;
}

export interface InspirationPrompt {
  artistBio?: string;
  preferredStyle?: string;
  numberOfIdeas?: number;
}

// ── Users ─────────────────────────────────────────────────────────────────────
export interface TopArtist {
  id: string;
  displayName?: string;
  galleryName?: string;
  profilePicUrl?: string;
  bio?: string;
  artworkCount: number;
  followerCount: number;
  averageRating: number;
}

export interface UserPublicProfile {
  id: string;
  displayName?: string;
  email?: string;
  userType: UserType;
  galleryName?: string;
  bio?: string;
  profilePicUrl?: string;
  createdAt: string;
  artworkCount: number;
  followerCount: number;
  followingCount: number;
}

// ── Analytics ─────────────────────────────────────────────────────────────────
export interface AnalyticsSummary {
  totalArtworks: number;
  totalLikes: number;
  totalReviews: number;
  totalFollowers: number;
  averageRating: number;
  totalSales: number;
  totalOrders: number;
}

export interface SalesData {
  month: string;
  total: number;
}

export interface InteractionsData {
  month: string;
  likes: number;
  comments: number;
  views: number;
}

// ── Notification Settings ─────────────────────────────────────────────────────
export interface NotificationSettings {
  emailLikes: boolean;
  emailFollows: boolean;
  emailComments: boolean;
  emailReviews: boolean;
}
