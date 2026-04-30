import type { ChangeEvent } from "react";
import type { AlbumListItem } from "../api/albumsApi";

type AlbumsTableProps = {
  albums: AlbumListItem[];
  albumsLoading: boolean;

  selectedAlbumIds: string[];
  allSelectableChecked: boolean;
  selectableAlbumsCount: number;

  displayedPage: number;
  displayedTotalPages: number;

  buildImageUrl: (path: string | null | undefined) => string;
  formatDate: (value: string) => string;
  canDeleteAlbum: (album: AlbumListItem) => boolean;

  onOpenAlbum: (album: AlbumListItem) => void;
  onToggleAlbumSelection: (
    event: ChangeEvent<HTMLInputElement>,
    album: AlbumListItem
  ) => void;
  onToggleAllSelected: (event: ChangeEvent<HTMLInputElement>) => void;
  onChangeAlbumPage: (nextPage: number) => void;
};

function AlbumsTable({
  albums,
  albumsLoading,
  selectedAlbumIds,
  allSelectableChecked,
  selectableAlbumsCount,
  displayedPage,
  displayedTotalPages,
  buildImageUrl,
  formatDate,
  canDeleteAlbum,
  onOpenAlbum,
  onToggleAlbumSelection,
  onToggleAllSelected,
  onChangeAlbumPage,
}: AlbumsTableProps) {
  return (
    <>
      <div className="albums-separator"></div>

      <div className="table-wrapper">
        <table className="albums-table">
          <thead>
            <tr>
              <th className="select-column">
                <input
                  type="checkbox"
                  checked={allSelectableChecked}
                  disabled={selectableAlbumsCount === 0}
                  onChange={onToggleAllSelected}
                  title="Select all visible albums"
                />
              </th>
              <th>Cover</th>
              <th>Title</th>
              <th>Owner</th>
              <th>Photos</th>
              <th>Created</th>
            </tr>
          </thead>

          <tbody>
            {albumsLoading ? (
              <tr>
                <td colSpan={6} className="empty-cell">
                  Loading albums...
                </td>
              </tr>
            ) : albums.length === 0 ? (
              <tr>
                <td colSpan={6} className="empty-cell">
                  No albums found.
                </td>
              </tr>
            ) : (
              albums.map((album) => (
                <tr
                  key={album.id}
                  className="clickable-row"
                  onClick={() => onOpenAlbum(album)}
                >
                  <td className="select-column">
                    {canDeleteAlbum(album) && (
                      <input
                        type="checkbox"
                        checked={selectedAlbumIds.includes(album.id)}
                        onClick={(event) => event.stopPropagation()}
                        onChange={(event) =>
                          onToggleAlbumSelection(event, album)
                        }
                        title="Select album"
                      />
                    )}
                  </td>

                  <td>
                    {album.coverThumbnailUrl ? (
                      <img
                        className="album-cover"
                        src={buildImageUrl(album.coverThumbnailUrl)}
                        alt={album.title}
                      />
                    ) : (
                      <span className="muted-text">No cover</span>
                    )}
                  </td>

                  <td>{album.title}</td>
                  <td>{album.ownerEmail}</td>
                  <td>{album.photosCount}</td>
                  <td>{formatDate(album.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <button
          className="button"
          disabled={displayedPage <= 1}
          onClick={() => onChangeAlbumPage(displayedPage - 1)}
        >
          Previous
        </button>

        <span>
          Page {displayedPage} of {displayedTotalPages}
        </span>

        <button
          className="button"
          disabled={displayedPage >= displayedTotalPages}
          onClick={() => onChangeAlbumPage(displayedPage + 1)}
        >
          Next
        </button>
      </div>
    </>
  );
}

export default AlbumsTable;