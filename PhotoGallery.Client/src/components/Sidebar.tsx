import type { FormEvent } from "react";
import type { CurrentUser } from "../api/authApi";

type AlbumMode = "all" | "my";

type SidebarProps = {
  isLoggedIn: boolean;
  user: CurrentUser | null;
  isAdmin: boolean;

  email: string;
  password: string;
  loginError: string;
  loginLoading: boolean;

  albumMode: AlbumMode;

  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onLogin: (event: FormEvent<HTMLFormElement>) => void;
  onLogout: () => void;
  onChangeAlbumMode: (mode: AlbumMode) => void;
};

function Sidebar({
  isLoggedIn,
  user,
  isAdmin,
  email,
  password,
  loginError,
  loginLoading,
  albumMode,
  onEmailChange,
  onPasswordChange,
  onLogin,
  onLogout,
  onChangeAlbumMode,
}: SidebarProps) {
  return (
    <aside className="sidebar">

      <section className="sidebar-card">
        {isLoggedIn && user ? (
          <div className="account-box">
            <p className="account-label">Logged in as</p>
            <p className="account-email">{user.email}</p>
            <p className="account-role">Roles: {user.roles.join(", ")}</p>

            {isAdmin && <p className="admin-label">Admin mode</p>}

            <button className="button full-width" onClick={onLogout}>
              Logout
            </button>
          </div>
        ) : (
          <form className="form-stack" onSubmit={onLogin}>
            <h2>Login</h2>

            <input
              className="input"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(event) => onEmailChange(event.target.value)}
            />

            <input
              className="input"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(event) => onPasswordChange(event.target.value)}
            />

            <button
              className="button button-dark full-width"
              type="submit"
              disabled={loginLoading}
            >
              {loginLoading ? "Signing in..." : "Login"}
            </button>

            {loginError && <p className="error-text">{loginError}</p>}
          </form>
        )}

        <div className="credentials-box">
          <p className="credentials-title">Test credentials</p>

          <div className="credential-item">
            <strong>Admin</strong>
            <span>admin@example.com</span>
            <span>Admin123!</span>
          </div>

          <div className="credential-item">
            <strong>User</strong>
            <span>user@example.com</span>
            <span>User123!</span>
          </div>
        </div>
      </section>

      <section className="sidebar-card">
        <h2>Albums view</h2>

        <div className="mode-switch-vertical">
          <button
            className={albumMode === "all" ? "active" : ""}
            onClick={() => onChangeAlbumMode("all")}
          >
            All albums
          </button>

          <button
            className={albumMode === "my" ? "active" : ""}
            disabled={!isLoggedIn}
            onClick={() => onChangeAlbumMode("my")}
          >
            My albums
          </button>
        </div>

        {!isLoggedIn && (
          <p className="small-muted">Login to enable “My albums”.</p>
        )}
      </section>
    </aside>
  );
}

export default Sidebar;