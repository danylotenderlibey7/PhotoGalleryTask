import { apiClient } from "./apiClient";

export type AlbumListItem = {
  id: string;
  title: string;
  ownerEmail: string;
  photosCount: number;
  coverThumbnailUrl: string | null;
  createdAt: string;
};

export type PagedResult<T> = {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  from: number;
  to: number;
};

export type CreateAlbumRequest = {
  title: string;
};

export async function getAlbums(page: number = 1, pageSize: number = 5) {
  const response = await apiClient.get<PagedResult<AlbumListItem>>(
    `/albums?page=${page}&pageSize=${pageSize}`
  );

  return response.data;
}

export async function getMyAlbums(page: number = 1, pageSize: number = 5) {
  const response = await apiClient.get<PagedResult<AlbumListItem>>(
    `/albums/my?page=${page}&pageSize=${pageSize}`
  );

  return response.data;
}

export async function createAlbum(request: CreateAlbumRequest) {
  const response = await apiClient.post<AlbumListItem>("/albums", request);
  return response.data;
}

export async function deleteAlbum(albumId: string) {
  await apiClient.delete(`/albums/${albumId}`);
}