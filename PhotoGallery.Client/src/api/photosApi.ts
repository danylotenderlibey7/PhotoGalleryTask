import { apiClient } from "./apiClient";
import type { PagedResult } from "./albumsApi";

export type PhotoListItem = {
  id: string;
  filePath: string;
  thumbnailFilePath: string;
  likesCount: number;
  dislikesCount: number;
  createdAt: string;
};

export async function getPhotosByAlbum(
  albumId: string,
  page: number = 1,
  pageSize: number = 5
) {
  const response = await apiClient.get<PagedResult<PhotoListItem>>(
    `/albums/${albumId}/photos?page=${page}&pageSize=${pageSize}`
  );

  return response.data;
}

export async function uploadPhoto(albumId: string, file: File) {
  const formData = new FormData();
  formData.append("File", file);

  const response = await apiClient.post<PhotoListItem>(
    `/albums/${albumId}/photos`,
    formData
  );

  return response.data;
}

export async function deletePhoto(photoId: string) {
  await apiClient.delete(`/photos/${photoId}`);
}