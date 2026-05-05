import { useMutation, useQuery, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { artworksApi } from '@/api/artworks.api';
import type { UpdateArtworkRequest, SearchFilters } from '@/types';

export const useMyArtworks = () =>
  useQuery({ queryKey: ['my-artworks'], queryFn: artworksApi.getMyArtworks });

export const useArtwork = (id: string) =>
  useQuery({
    queryKey: ['artwork', id],
    queryFn: () => artworksApi.getById(id),
    enabled: !!id,
  });

export const useCreateArtwork = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ formData }: { formData: FormData }) =>
      artworksApi.create({} as any, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-artworks'] });
      Toast.show({ type: 'success', text1: 'Artwork created!', text2: 'Your artwork has been uploaded' });
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Upload failed', text2: error?.response?.data?.error || 'Please try again' });
    },
  });
};

export const useUpdateArtwork = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateArtworkRequest }) =>
      artworksApi.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['artwork', id] });
      queryClient.invalidateQueries({ queryKey: ['my-artworks'] });
      Toast.show({ type: 'success', text1: 'Artwork updated!' });
    },
    onError: (error: any) => {
      Toast.show({ type: 'error', text1: 'Update failed', text2: error?.response?.data?.error });
    },
  });
};

export const useDeleteArtwork = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => artworksApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-artworks'] });
      Toast.show({ type: 'success', text1: 'Artwork deleted' });
    },
    onError: () => {
      Toast.show({ type: 'error', text1: 'Delete failed' });
    },
  });
};

export const useSearchArtworks = (filters: SearchFilters) =>
  useQuery({
    queryKey: ['search-artworks', filters],
    queryFn: () => artworksApi.search(filters),
    enabled: true,
  });

export const useSearchSuggestions = (query: string) =>
  useQuery({
    queryKey: ['suggestions', query],
    queryFn: () => artworksApi.getSuggestions(query),
    enabled: query.length >= 2,
  });

export const useAnalyticsSummary = () =>
  useQuery({ queryKey: ['analytics-summary'], queryFn: artworksApi.getAnalyticsSummary });

export const useSalesData = (months = 6) =>
  useQuery({ queryKey: ['sales-data', months], queryFn: () => artworksApi.getSalesData(months) });

export const useInteractionsData = (months = 6) =>
  useQuery({ queryKey: ['interactions-data', months], queryFn: () => artworksApi.getInteractionsData(months) });
