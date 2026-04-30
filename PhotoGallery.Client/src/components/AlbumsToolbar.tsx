import type { FormEvent } from "react";

type AlbumsToolbarProps = {
  isLoggedIn: boolean;

  newAlbumTitle: string;
  selectedAlbumIdsCount: number;
  createAlbumLoading: boolean;
  bulkDeleteLoading: boolean;

  onNewAlbumTitleChange: (value: string) => void;
  onCreateAlbum: (event: FormEvent<HTMLFormElement>) => void;
  onBulkDeleteAlbums: () => void;
};

function AlbumsToolbar({
  isLoggedIn,
  newAlbumTitle,
  selectedAlbumIdsCount,
  createAlbumLoading,
  bulkDeleteLoading,
  onNewAlbumTitleChange,
  onCreateAlbum,
  onBulkDeleteAlbums,
}: AlbumsToolbarProps) {
  return (
    <div className="right-controls">
      <div className="albums-toolbar">
        <button
          className="button bulk-delete-button"
          onClick={onBulkDeleteAlbums}
          disabled={selectedAlbumIdsCount === 0 || bulkDeleteLoading}
          type="button"
        >
          <i className="bi bi-trash"></i>
          {bulkDeleteLoading
            ? "Deleting..."
            : selectedAlbumIdsCount > 0
            ? `Delete selected (${selectedAlbumIdsCount})`
            : "Delete selected"}
        </button>

        {isLoggedIn && (
          <form className="create-album-inline" onSubmit={onCreateAlbum}>
            <input
              className="input"
              type="text"
              placeholder="Album title"
              value={newAlbumTitle}
              onChange={(event) => onNewAlbumTitleChange(event.target.value)}
            />

            <button
              className="button button-dark"
              type="submit"
              disabled={createAlbumLoading}
            >
              {createAlbumLoading ? "Creating..." : "Create"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default AlbumsToolbar;