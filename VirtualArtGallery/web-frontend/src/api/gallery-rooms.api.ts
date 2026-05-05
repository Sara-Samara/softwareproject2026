// api/gallery-rooms.api.ts
import api from './axiosInstance';
import type { GalleryRoom, CreateRoomRequest, UpdateRoomRequest } from '@/types';

export const galleryRoomsApi = {
  getMyRooms: () =>
    api.get<GalleryRoom[]>('/api/gallery-rooms').then(r => r.data),

  getRoom: (roomId: string) =>
    api.get<GalleryRoom>(`/api/gallery-rooms/${roomId}`).then(r => r.data),

  createRoom: (data: CreateRoomRequest) =>
    api.post<GalleryRoom>('/api/gallery-rooms', data).then(r => r.data),

  updateRoom: (roomId: string, data: UpdateRoomRequest) =>
    api.put<GalleryRoom>(`/api/gallery-rooms/${roomId}`, data).then(r => r.data),

  deleteRoom: (roomId: string) =>
    api.delete(`/api/gallery-rooms/${roomId}`),

  moveArtwork: (artworkId: string, roomId: string) =>
    api.post(`/api/gallery-rooms/artworks/${artworkId}/move/${roomId}`),

  getConnectedRooms: (roomId: string) =>
    api.get<{ roomId: string; roomName: string; positionX: number; positionZ: number }[]>(
      `/api/gallery-rooms/${roomId}/connections`
    ).then(r => r.data),
};