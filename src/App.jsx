import { useState, useEffect, useRef } from "react";
import "./App.css";

function App() {
  const [username, setUsername] = useState("");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Store previously searched profiles
  const cache = useRef({});

  useEffect(() => {
    const searchName = username.trim();

    if (!searchName) {
      setUser(null);
      setError("");
      setLoading(false);
      return;
    }

    // Check cache before API request
    const cachedUser = cache.current[searchName.toLowerCase()];

    if (cachedUser) {
      setUser(cachedUser);
      setError("");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      setUser(null);

      try {
        const response = await fetch(
          `https://api.github.com/users/${encodeURIComponent(searchName)}`,
          {
            signal: controller.signal,
            headers: {
              Accept: "application/vnd.github+json",
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error("GitHub user not found!");
          }

          if (response.status === 403 || response.status === 429) {
            throw new Error(
              "GitHub API rate limit exceeded. Please try again later."
            );
          }

          throw new Error(
            data.message || `API Error: ${response.status}`
          );
        }

        // Save successful response in cache
        cache.current[searchName.toLowerCase()] = data;

        setUser(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            err.message || "Something went wrong. Please try again."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [username]);

  const handleSearch = () => {
    setUsername((previous) => previous.trim());
  };

  return (
    <div className="app">
      <nav className="navbar">
        <h2>
          GitHub<span>Explorer</span>
        </h2>

        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
        >
          GitHub
        </a>
      </nav>

      <main className="hero">
        <span className="tag">
          DEVELOPER PROFILE FINDER
        </span>

        <h1>
          Discover Developers
          <br />
          <span>Around The World.</span>
        </h1>

        <p>
          Explore GitHub profiles, discover developers
          and learn about their open-source projects.
        </p>

        <div className="search-box">
          <input
            type="text"
            placeholder="Enter GitHub username..."
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSearch();
              }
            }}
          />

          <button onClick={handleSearch}>
            Search
          </button>
        </div>

        <div className="hint">
          Search any public GitHub username
        </div>

        {loading && (
          <div className="message">
            Loading profile...
          </div>
        )}

        {error && (
          <div className="message error">
            {error}
          </div>
        )}

        {user && !loading && (
          <div className="profile-card">
            <img
              src={user.avatar_url}
              alt={`${user.login} avatar`}
              className="avatar"
              loading="lazy"
              decoding="async"
              width="120"
              height="120"
             />
            <h2>{user.name || user.login}</h2>

            <p className="username">
              @{user.login}
            </p>

            <p className="bio">
              {user.bio || "No bio available."}
            </p>

            <div className="stats">
              <div>
                <strong>{user.public_repos}</strong>
                <span>Repositories</span>
              </div>

              <div>
                <strong>{user.followers}</strong>
                <span>Followers</span>
              </div>

              <div>
                <strong>{user.following}</strong>
                <span>Following</span>
              </div>
            </div>

            <a
              href={user.html_url}
              target="_blank"
              rel="noreferrer"
              className="profile-link"
            >
              View GitHub Profile →
            </a>
          </div>
        )}
      </main>

      <footer>
        Built with React.js | GitHub REST API
      </footer>
    </div>
  );
}

export default App;
