import { useEffect, useState } from "react";
import type { FormEvent, ChangeEvent } from "react";

import "bootstrap-icons/font/bootstrap-icons.css";
import "./App.css";

import {
  createAlbum,
  deleteAlbum,
  getAlbums,
  getMyAlbums,
} from "./api/albumsApi";
import type { AlbumListItem } from "./api/albumsApi";

import { getMe, login } from "./api/authApi";
import type { CurrentUser } from "./api/authApi";

import {
  deletePhoto,
  getPhotosByAlbum,
  uploadPhoto,
} from "./api/photosApi";
import type { PhotoListItem } from "./api/photosApi";

import { setReaction } from "./api/reactionsApi";
import type { ReactionType as ReactionTypeValue } from "./api/reactionsApi";

import Sidebar from "./components/Sidebar";
import AlbumsToolbar from "./components/AlbumsToolbar";
import AlbumsTable from "./components/AlbumsTable";
import AlbumDetails from "./components/AlbumDetails";
import FullImageModal from "./components/FullImageModal";

const API_BASE_URL = "https://localhost:7280";
const ALBUMS_PAGE_SIZE = 5;
const PHOTOS_PAGE_SIZE = 20;

type AlbumMode = "all" | "my";

type PhotoReactionState = {
  likesCount: number;
  dislikesCount: number;
  currentUserReaction: ReactionTypeValue | null;
};

function App() {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token")
  );

  const [user, setUser] = useState<CurrentUser | null>(null);

  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("Admin123!");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [albumMode, setAlbumMode] = useState<AlbumMode>("all");

  const [allAlbums, setAllAlbums] = useState<AlbumListItem[]>([]);
  const [allAlbumsPage, setAllAlbumsPage] = useState(1);
  const [allAlbumsTotalPages, setAllAlbumsTotalPages] = useState(1);

  const [myAlbums, setMyAlbums] = useState<AlbumListItem[]>([]);
  const [myAlbumsPage, setMyAlbumsPage] = useState(1);
  const [myAlbumsTotalPages, setMyAlbumsTotalPages] = useState(1);

  const [albumsLoading, setAlbumsLoading] = useState(false);
  const [albumsError, setAlbumsError] = useState("");

  const [newAlbumTitle, setNewAlbumTitle] = useState("");
  const [createAlbumError, setCreateAlbumError] = useState("");
  const [createAlbumLoading, setCreateAlbumLoading] = useState(false);

  const [selectedAlbumIds, setSelectedAlbumIds] = useState<string[]>([]);
  const [bulkDeleteLoading, setBulkDeleteLoading] = useState(false);

  const [selectedAlbum, setSelectedAlbum] = useState<AlbumListItem | null>(null);

  const [photos, setPhotos] = useState<PhotoListItem[]>([]);
  const [photosLoading, setPhotosLoading] = useState(false);
  const [photosError, setPhotosError] = useState("");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState("");
  const [uploadLoading, setUploadLoading] = useState(false);

  const [fullImageUrl, setFullImageUrl] = useState<string | null>(null);

  const [reactions, setReactions] = useState<
    Record<string, PhotoReactionState>
  >({});

  const isLoggedIn = token !== null && user !== null;
  const isAdmin = user?.roles.includes("Admin") ?? false;

  const displayedAlbums = albumMode === "all" ? allAlbums : myAlbums;
  const displayedPage = albumMode === "all" ? allAlbumsPage : myAlbumsPage;
  const displayedTotalPages =
    albumMode === "all" ? allAlbumsTotalPages : myAlbumsTotalPages;

  const selectableAlbums = displayedAlbums.filter((album) =>
    canDeleteAlbum(album)
  );

  const allSelectableChecked =
    selectableAlbums.length > 0 &&
    selectableAlbums.every((album) => selectedAlbumIds.includes(album.id));

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }

    loadCurrentUser();
  }, [token]);

  useEffect(() => {
    setSelectedAlbumIds([]);

    if (albumMode === "all") {
      loadAllAlbums(allAlbumsPage);
      return;
    }

    if (albumMode === "my" && isLoggedIn) {
      loadMyAlbums(myAlbumsPage);
      return;
    }

    if (albumMode === "my" && !isLoggedIn) {
      setMyAlbums([]);
      setMyAlbumsTotalPages(1);
    }
  }, [albumMode, allAlbumsPage, myAlbumsPage, isLoggedIn]);

  async function loadCurrentUser() {
    try {
      const currentUser = await getMe();
      setUser(currentUser);
    } catch (error) {
      console.error(error);
      localStorage.removeItem("token");
      setToken(null);
      setUser(null);
    }
  }

  async function loadAllAlbums(page: number = allAlbumsPage) {
    try {
      setAlbumsLoading(true);
      setAlbumsError("");

      const data = await getAlbums(page, ALBUMS_PAGE_SIZE);

      setAllAlbums(data.items);
      setAllAlbumsTotalPages(data.totalPages || 1);
    } catch (error) {
      console.error(error);
      setAlbumsError("Failed to load albums.");
    } finally {
      setAlbumsLoading(false);
    }
  }

  async function loadMyAlbums(page: number = myAlbumsPage) {
    if (!isLoggedIn) {
      setMyAlbums([]);
      setMyAlbumsTotalPages(1);
      return;
    }

    try {
      setAlbumsLoading(true);
      setAlbumsError("");

      const data = await getMyAlbums(page, ALBUMS_PAGE_SIZE);

      setMyAlbums(data.items);
      setMyAlbumsTotalPages(data.totalPages || 1);
    } catch (error) {
      console.error(error);
      setAlbumsError("Failed to load my albums.");
    } finally {
      setAlbumsLoading(false);
    }
  }

  async function loadAllPhotos(albumId: string) {
    try {
      setPhotosLoading(true);
      setPhotosError("");

      const firstPage = await getPhotosByAlbum(albumId, 1, PHOTOS_PAGE_SIZE);
      let allPhotos = [...firstPage.items];

      for (let page = 2; page <= firstPage.totalPages; page++) {
        const nextPage = await getPhotosByAlbum(
          albumId,
          page,
          PHOTOS_PAGE_SIZE
        );

        allPhotos = [...allPhotos, ...nextPage.items];
      }

      setPhotos(allPhotos);

      const nextReactions: Record<string, PhotoReactionState> = {};

      for (const photo of allPhotos) {
        nextReactions[photo.id] = {
          likesCount: photo.likesCount,
          dislikesCount: photo.dislikesCount,
          currentUserReaction: null,
        };
      }

      setReactions(nextReactions);
    } catch (error) {
      console.error(error);
      setPhotosError("Failed to load photos.");
    } finally {
      setPhotosLoading(false);
    }
  }

  function buildImageUrl(path: string | null | undefined) {
    if (!path) return "";
    if (path.startsWith("http")) return path;

    return `${API_BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
  }

  function formatDate(value: string) {
    return new Date(value).toLocaleString();
  }

  function isOwner(album: AlbumListItem) {
    return user?.email === album.ownerEmail;
  }

  function canDeleteAlbum(album: AlbumListItem) {
    return isLoggedIn && (isAdmin || isOwner(album));
  }

  function canManageSelectedAlbum() {
    if (!selectedAlbum) return false;

    return isLoggedIn && (isAdmin || isOwner(selectedAlbum));
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setLoginLoading(true);
      setLoginError("");

      const result = await login({
        email,
        password,
      });

      localStorage.setItem("token", result.token);
      setToken(result.token);

      const currentUser = await getMe();
      setUser(currentUser);
    } catch (error) {
      console.error(error);
      setLoginError("Login failed.");
    } finally {
      setLoginLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");

    setToken(null);
    setUser(null);
    setAlbumMode("all");
    setSelectedAlbum(null);
    setSelectedAlbumIds([]);
    setPhotos([]);
    setReactions({});
    setSelectedFile(null);
    setLoginError("");
    setUploadError("");
  }

  function handleChangeAlbumMode(mode: AlbumMode) {
    setAlbumMode(mode);
    setSelectedAlbum(null);
    setSelectedAlbumIds([]);
  }

  async function handleCreateAlbum(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = newAlbumTitle.trim();

    if (!title) {
      setCreateAlbumError("Album title is required.");
      return;
    }

    try {
      setCreateAlbumLoading(true);
      setCreateAlbumError("");

      await createAlbum({ title });

      setNewAlbumTitle("");
      setAllAlbumsPage(1);
      setMyAlbumsPage(1);

      await loadAllAlbums(1);

      if (isLoggedIn) {
        await loadMyAlbums(1);
        setAlbumMode("my");
      }
    } catch (error) {
      console.error(error);
      setCreateAlbumError("Failed to create album.");
    } finally {
      setCreateAlbumLoading(false);
    }
  }

  async function handleOpenAlbum(album: AlbumListItem) {
    setSelectedAlbum(album);
    setPhotos([]);
    setReactions({});
    setSelectedFile(null);
    setUploadError("");
    setPhotosError("");

    await loadAllPhotos(album.id);
  }

  function handleToggleAlbumSelection(
    event: ChangeEvent<HTMLInputElement>,
    album: AlbumListItem
  ) {
    event.stopPropagation();

    if (!canDeleteAlbum(album)) return;

    setSelectedAlbumIds((current) => {
      if (event.target.checked) {
        return [...current, album.id];
      }

      return current.filter((id) => id !== album.id);
    });
  }

  function handleToggleAllSelected(event: ChangeEvent<HTMLInputElement>) {
    event.stopPropagation();

    if (event.target.checked) {
      setSelectedAlbumIds(selectableAlbums.map((album) => album.id));
      return;
    }

    setSelectedAlbumIds([]);
  }

  async function handleBulkDeleteAlbums() {
    if (selectedAlbumIds.length === 0) return;

    const confirmed = window.confirm(
      `Delete ${selectedAlbumIds.length} selected album(s)?`
    );

    if (!confirmed) return;

    try {
      setBulkDeleteLoading(true);
      setAlbumsError("");

      for (const albumId of selectedAlbumIds) {
        await deleteAlbum(albumId);
      }

      if (selectedAlbum && selectedAlbumIds.includes(selectedAlbum.id)) {
        setSelectedAlbum(null);
        setPhotos([]);
        setReactions({});
      }

      setSelectedAlbumIds([]);

      await loadAllAlbums(allAlbumsPage);

      if (isLoggedIn) {
        await loadMyAlbums(myAlbumsPage);
      }
    } catch (error) {
      console.error(error);
      setAlbumsError("Failed to delete selected albums.");
    } finally {
      setBulkDeleteLoading(false);
    }
  }

  function handleBackToAlbums() {
    setSelectedAlbum(null);
    setPhotos([]);
    setReactions({});
    setSelectedFile(null);
    setUploadError("");
    setPhotosError("");
  }

  async function handleUploadPhoto(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedAlbum || !selectedFile) return;

    try {
      setUploadLoading(true);
      setUploadError("");

      await uploadPhoto(selectedAlbum.id, selectedFile);

      setSelectedFile(null);

      await loadAllPhotos(selectedAlbum.id);
      await loadAllAlbums(allAlbumsPage);

      if (isLoggedIn) {
        await loadMyAlbums(myAlbumsPage);
      }
    } catch (error) {
      console.error(error);
      setUploadError("Failed to upload photo.");
    } finally {
      setUploadLoading(false);
    }
  }

  async function handleDeletePhoto(photoId: string) {
    if (!selectedAlbum) return;

    const confirmed = window.confirm("Delete this photo?");

    if (!confirmed) return;

    try {
      await deletePhoto(photoId);

      await loadAllPhotos(selectedAlbum.id);
      await loadAllAlbums(allAlbumsPage);

      if (isLoggedIn) {
        await loadMyAlbums(myAlbumsPage);
      }
    } catch (error) {
      console.error(error);
      setPhotosError("Failed to delete photo.");
    }
  }

  async function handleSetReaction(photoId: string, type: ReactionTypeValue) {
    if (!isLoggedIn) return;

    try {
      const result = await setReaction(photoId, type);

      setReactions((current) => ({
        ...current,
        [photoId]: {
          likesCount: result.likesCount,
          dislikesCount: result.dislikesCount,
          currentUserReaction: result.currentUserReaction,
        },
      }));
    } catch (error) {
      console.error(error);
      setPhotosError("Failed to set reaction.");
    }
  }

  function handleChangeAlbumPage(nextPage: number) {
    if (nextPage < 1 || nextPage > displayedTotalPages) return;

    setSelectedAlbumIds([]);

    if (albumMode === "all") {
      setAllAlbumsPage(nextPage);
    } else {
      setMyAlbumsPage(nextPage);
    }
  }

  return (
    <div className="app-layout">
      <Sidebar
        isLoggedIn={isLoggedIn}
        user={user}
        isAdmin={isAdmin}
        email={email}
        password={password}
        loginError={loginError}
        loginLoading={loginLoading}
        albumMode={albumMode}
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onChangeAlbumMode={handleChangeAlbumMode}
      />

      <main className="main-content">
        {!selectedAlbum ? (
          <section className="content-panel">
            <div className="content-topbar">
              <div>
                <h2>{albumMode === "all" ? "All albums" : "My albums"}</h2>
                <p>Click on an album row to open photos.</p>
              </div>

              <AlbumsToolbar
                isLoggedIn={isLoggedIn}
                newAlbumTitle={newAlbumTitle}
                selectedAlbumIdsCount={selectedAlbumIds.length}
                createAlbumLoading={createAlbumLoading}
                bulkDeleteLoading={bulkDeleteLoading}
                onNewAlbumTitleChange={setNewAlbumTitle}
                onCreateAlbum={handleCreateAlbum}
                onBulkDeleteAlbums={handleBulkDeleteAlbums}
              />
            </div>

            {!isLoggedIn && (
              <p className="hint-text">
                Login to create albums and access “My albums”.
              </p>
            )}

            {createAlbumError && (
              <p className="error-text">{createAlbumError}</p>
            )}

            {albumsError && <p className="error-text">{albumsError}</p>}

            <AlbumsTable
              albums={displayedAlbums}
              albumsLoading={albumsLoading}
              selectedAlbumIds={selectedAlbumIds}
              allSelectableChecked={allSelectableChecked}
              selectableAlbumsCount={selectableAlbums.length}
              displayedPage={displayedPage}
              displayedTotalPages={displayedTotalPages}
              buildImageUrl={buildImageUrl}
              formatDate={formatDate}
              canDeleteAlbum={canDeleteAlbum}
              onOpenAlbum={handleOpenAlbum}
              onToggleAlbumSelection={handleToggleAlbumSelection}
              onToggleAllSelected={handleToggleAllSelected}
              onChangeAlbumPage={handleChangeAlbumPage}
            />
          </section>
        ) : (
          <AlbumDetails
            selectedAlbum={selectedAlbum}
            photos={photos}
            photosLoading={photosLoading}
            photosError={photosError}
            uploadError={uploadError}
            uploadLoading={uploadLoading}
            selectedFile={selectedFile}
            isLoggedIn={isLoggedIn}
            canManageSelectedAlbum={canManageSelectedAlbum()}
            reactions={reactions}
            buildImageUrl={buildImageUrl}
            formatDate={formatDate}
            onBackToAlbums={handleBackToAlbums}
            onSelectedFileChange={setSelectedFile}
            onUploadPhoto={handleUploadPhoto}
            onDeletePhoto={handleDeletePhoto}
            onSetReaction={handleSetReaction}
            onOpenFullImage={setFullImageUrl}
          />
        )}
      </main>

      <FullImageModal
        fullImageUrl={fullImageUrl}
        onClose={() => setFullImageUrl(null)}
      />
    </div>
  );
}

export default App;