import type { FormEvent } from "react";
import type { AlbumListItem } from "../api/albumsApi";
import type { PhotoListItem } from "../api/photosApi";
import { ReactionType } from "../api/reactionsApi";
import type { ReactionType as ReactionTypeValue } from "../api/reactionsApi";

type PhotoReactionState = {
  likesCount: number;
  dislikesCount: number;
  currentUserReaction: ReactionTypeValue | null;
};

type AlbumDetailsProps = {
  selectedAlbum: AlbumListItem;
  photos: PhotoListItem[];
  photosLoading: boolean;
  photosError: string;

  uploadError: string;
  uploadLoading: boolean;
  selectedFile: File | null;

  isLoggedIn: boolean;
  canManageSelectedAlbum: boolean;

  reactions: Record<string, PhotoReactionState>;

  buildImageUrl: (path: string | null | undefined) => string;
  formatDate: (value: string) => string;

  onBackToAlbums: () => void;
  onSelectedFileChange: (file: File | null) => void;
  onUploadPhoto: (event: FormEvent<HTMLFormElement>) => void;
  onDeletePhoto: (photoId: string) => void;
  onSetReaction: (photoId: string, type: ReactionTypeValue) => void;
  onOpenFullImage: (url: string) => void;
};

function AlbumDetails({
  selectedAlbum,
  photos,
  photosLoading,
  photosError,
  uploadError,
  uploadLoading,
  selectedFile,
  isLoggedIn,
  canManageSelectedAlbum,
  reactions,
  buildImageUrl,
  formatDate,
  onBackToAlbums,
  onSelectedFileChange,
  onUploadPhoto,
  onDeletePhoto,
  onSetReaction,
  onOpenFullImage,
}: AlbumDetailsProps) {
  return (
    <section className="content-panel">
      <div className="album-header">
        <div>
          <button className="text-button" onClick={onBackToAlbums}>
            <i className="bi bi-arrow-left"></i>
            Back to albums
          </button>

          <h2>{selectedAlbum.title}</h2>
          <p>Owner: {selectedAlbum.ownerEmail}</p>
        </div>

        {canManageSelectedAlbum && (
          <form className="upload-form" onSubmit={onUploadPhoto}>
            <input
              className="input file-input"
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={(event) =>
                onSelectedFileChange(event.target.files?.[0] ?? null)
              }
            />

            <button
              className="button button-dark"
              type="submit"
              disabled={!selectedFile || uploadLoading}
            >
              {uploadLoading ? "Uploading..." : "Upload photo"}
            </button>
          </form>
        )}
      </div>

      {uploadError && <p className="error-text">{uploadError}</p>}
      {photosError && <p className="error-text">{photosError}</p>}

      {photosLoading ? (
        <div className="empty-state">Loading photos...</div>
      ) : photos.length === 0 ? (
        <div className="empty-state">
          <h3>No photos yet</h3>
          <p>Upload the first photo to this album.</p>
        </div>
      ) : (
        <div className="photos-grid">
          {photos.map((photo) => {
            const reaction = reactions[photo.id] ?? {
              likesCount: photo.likesCount,
              dislikesCount: photo.dislikesCount,
              currentUserReaction: null,
            };

            return (
              <article key={photo.id} className="photo-card">
                <button
                  className="photo-preview"
                  onClick={() => onOpenFullImage(buildImageUrl(photo.filePath))}
                >
                  <img
                    src={buildImageUrl(photo.thumbnailFilePath)}
                    alt="Album photo"
                  />
                </button>

                <div className="photo-info">
                  <span>{formatDate(photo.createdAt)}</span>
                </div>

                <div className="photo-actions">
                  <button
                    className={
                      reaction.currentUserReaction === ReactionType.Like
                        ? "reaction active"
                        : "reaction"
                    }
                    disabled={!isLoggedIn}
                    onClick={() => onSetReaction(photo.id, ReactionType.Like)}
                  >
                    <i className="bi bi-hand-thumbs-up"></i>
                    {reaction.likesCount}
                  </button>

                  <button
                    className={
                      reaction.currentUserReaction === ReactionType.Dislike
                        ? "reaction active"
                        : "reaction"
                    }
                    disabled={!isLoggedIn}
                    onClick={() =>
                      onSetReaction(photo.id, ReactionType.Dislike)
                    }
                  >
                    <i className="bi bi-hand-thumbs-down"></i>
                    {reaction.dislikesCount}
                  </button>

                  {canManageSelectedAlbum && (
                    <button
                      className="icon-button"
                      title="Delete photo"
                      onClick={() => onDeletePhoto(photo.id)}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default AlbumDetails;