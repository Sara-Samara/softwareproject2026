import api from './axiosInstance';
import type { Artwork, CreateArtworkRequest, UpdateArtworkRequest, SearchFilters, SearchResult, AnalyticsSummary, SalesData, InteractionsData } from '@/types';

export const artworksApi = {
  getMyArtworks: () => api.get<Artwork[]>('/api/artworks/my').then((r) => r.data),

  getById: (id: string) => api.get<Artwork>(`/api/artworks/${id}`).then((r) => r.data),

  create: (data: CreateArtworkRequest, imageFormData: FormData) =>
    api.post<Artwork>('/api/artworks', imageFormData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data),

  update: (id: string, data: UpdateArtworkRequest) =>
    api.put<Artwork>(`/api/artworks/${id}`, data).then((r) => r.data),

  updateImage: (id: string, formData: FormData) =>
    api.post<Artwork>(`/api/artworks/${id}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data),

  delete: (id: string) => api.delete(`/api/artworks/${id}`),

  search: (filters: SearchFilters) => {
    const params = new URLSearchParams();
    if (filters.query) params.append('query', filters.query);
    if (filters.minPrice !== undefined) params.append('minPrice', String(filters.minPrice));
    if (filters.maxPrice !== undefined) params.append('maxPrice', String(filters.maxPrice));
    if (filters.artworkType) params.append('artworkType', filters.artworkType);
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.page) params.append('page', String(filters.page));
    if (filters.pageSize) params.append('pageSize', String(filters.pageSize));
    return api.get<SearchResult<Artwork>>(`/api/artworks/search?${params}`).then((r) => r.data);
  },

  getSuggestions: (query: string) =>
    api.get<string[]>(`/api/artworks/suggestions?query=${query}`).then((r) => r.data),

  getAnalyticsSummary: () =>
    api.get<AnalyticsSummary>('/api/artworks/analytics/summary').then((r) => r.data),

  getSalesData: (months = 6) =>
    api.get<SalesData[]>(`/api/artworks/analytics/sales?months=${months}`).then((r) => r.data),

  getInteractionsData: (months = 6) =>
    api.get<InteractionsData[]>(`/api/artworks/analytics/interactions?months=${months}`).then((r) => r.data),
};
