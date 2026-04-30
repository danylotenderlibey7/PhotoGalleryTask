import { apiClient } from "./apiClient";

export const ReactionType = {
  Like: 1,
  Dislike: 2,
} as const;

export type ReactionType = (typeof ReactionType)[keyof typeof ReactionType];

export type ReactionResult = {
  photoId: string;
  likesCount: number;
  dislikesCount: number;
  currentUserReaction: ReactionType | null;
};

export async function setReaction(photoId: string, type: ReactionType) {
  const response = await apiClient.put<ReactionResult>(
    `/photos/${photoId}/reaction`,
    { type }
  );

  return response.data;
}