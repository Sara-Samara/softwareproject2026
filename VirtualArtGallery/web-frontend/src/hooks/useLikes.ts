import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { likesApi } from '@/api/likes.api'

export const likeKeys = {
  all: ['likes'] as const,
  artwork: (artworkId: string) => [...likeKeys.all, 'artwork', artworkId] as const,
}

export function useLikeStatus(artworkId: string) {
  return useQuery({
    queryKey: likeKeys.artwork(artworkId),
    queryFn: () => likesApi.getLikeStatus(artworkId),
    enabled: Boolean(artworkId),
    staleTime: 0, // Always refetch when invalidated
  })
}

export function useToggleLike() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (artworkId: string) => likesApi.toggleLike(artworkId),
    onSuccess: (data, artworkId) => {
      // ✅ Update the cache immediately with the new data
      queryClient.setQueryData(likeKeys.artwork(artworkId), data)
      
      // ✅ Also invalidate to ensure consistency
      queryClient.invalidateQueries({ queryKey: likeKeys.artwork(artworkId) })
      
      // ✅ Update artist stats and gallery data
      queryClient.invalidateQueries({ queryKey: ['artist-stats'] })
      queryClient.invalidateQueries({ queryKey: ['galleries'] })
      queryClient.invalidateQueries({ queryKey: ['artist-artworks'] })
      
      toast.success(data.isLiked ? '❤️ Liked!' : '💔 Unliked')
    },
    onError: (error: any) => {
      console.error('Toggle like error:', error)
      toast.error(error?.response?.data?.error || 'Failed to update like')
    },
  })
}