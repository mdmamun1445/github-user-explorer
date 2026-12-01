import { useState, useEffect, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";
import "./App.css";

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 25 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.92 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: "easeOut",
      staggerChildren: 0.12,
    },
  },
  exit: {
    opacity: 0,
    y: 20,
    scale: 0.95,
    transition: { duration: 0.25 },
  },
};

function App() {
  const [username, setUsername] = useState("");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const cache = useRef({});
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const searchName = username.trim();

    if (!searchName) {
      setUser(null);
      setError("");
      setLoading(false);
      return;
    }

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

  const animationProps = shouldReduceMotion
    ? {}
    : {
        initial: "hidden",
        animate: "visible",
        variants: itemVariants,
      };

  return (
    <motion.div
      className="app"
      initial={shouldReduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      <nav className="navbar">
        <h2>
          GitHub<span>Explorer</span>
        </h2>

        <motion.a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          whileHover={shouldReduceMotion ? {} : { scale: 1.08 }}
          whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
        >
          GitHub
        </motion.a>
      </nav>

      <motion.main
        className="hero"
        variants={containerVariants}
        initial={shouldReduceMotion ? false : "hidden"}
        animate="visible"
      >
        <motion.span className="tag" {...animationProps}>
          DEVELOPER PROFILE FINDER
        </motion.span>

        <motion.h1 {...animationProps}>
          Discover Developers
          <br />
          <span>Around The World.</span>
        </motion.h1>

        <motion.p {...animationProps}>
          Explore GitHub profiles, discover developers
          and learn about their open-source projects.
        </motion.p>

        <motion.div className="search-box" {...animationProps}>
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

          <motion.button
            onClick={handleSearch}
            whileHover={
              shouldReduceMotion
                ? {}
                : { scale: 1.05, y: -2 }
            }
            whileTap={
              shouldReduceMotion ? {} : { scale: 0.95 }
            }
            transition={{ duration: 0.2 }}
          >
            Search
          </motion.button>
        </motion.div>

        <motion.div className="hint" {...animationProps}>
          Search any public GitHub username
        </motion.div>

        <AnimatePresence mode="wait">
          {loading && (
            <motion.div
              key="loading"
              className="message"
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              Loading profile...
            </motion.div>
          )}

          {error && (
            <motion.div
              key="error"
              className="message error"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {user && !loading && (
            <motion.div
              key={user.login}
              className="profile-card"
              variants={cardVariants}
              initial={shouldReduceMotion ? false : "hidden"}
              animate="visible"
              exit={shouldReduceMotion ? undefined : "exit"}
              whileHover={
                shouldReduceMotion ? {} : { y: -6 }
              }
              transition={{ duration: 0.3 }}
            >
              <motion.img
                src={user.avatar_url}
                alt={`${user.login} avatar`}
                className="avatar"
                loading="lazy"
                decoding="async"
                width="120"
                height="120"
                initial={shouldReduceMotion ? false : { scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.4 }}
              />

              <motion.h2 variants={itemVariants}>
                {user.name || user.login}
              </motion.h2>

              <motion.p
                className="username"
                variants={itemVariants}
              >
                @{user.login}
              </motion.p>

              <motion.p
                className="bio"
                variants={itemVariants}
              >
                {user.bio || "No bio available."}
              </motion.p>

              <motion.div className="stats">
                {[
                  ["Repositories", user.public_repos],
                  ["Followers", user.followers],
                  ["Following", user.following],
                ].map(([label, value]) => (
                  <motion.div
                    key={label}
                    variants={itemVariants}
                    whileHover={
                      shouldReduceMotion ? {} : { scale: 1.08 }
                    }
                  >
                    <strong>{value}</strong>
                    <span>{label}</span>
                  </motion.div>
                ))}
              </motion.div>

              <motion.a
                href={user.html_url}
                target="_blank"
                rel="noreferrer"
                className="profile-link"
                whileHover={
                  shouldReduceMotion ? {} : { scale: 1.05 }
                }
                whileTap={
                  shouldReduceMotion ? {} : { scale: 0.95 }
                }
              >
                View GitHub Profile →
              </motion.a>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.main>
      <motion.section
  className="features-section"
  initial={shouldReduceMotion ? false : "hidden"}
  whileInView="visible"
  viewport={{ once: true, amount: 0.2 }}
  variants={{
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.25,
      },
    },
  }}
>
  <motion.h2
    variants={itemVariants}
  >
    Explore More with GitHub
  </motion.h2>

  <motion.p variants={itemVariants}>
    Discover developers and explore the open-source world.
  </motion.p>

  <div className="features-grid">
    {[
      {
        icon: "👨‍💻",
        title: "Discover Developers",
        description: "Find developers from around the world.",
      },
      {
        icon: "📂",
        title: "Explore Repositories",
        description: "Explore public projects and open-source work.",
      },
      {
        icon: "🌍",
        title: "Connect Globally",
        description: "Discover developers and their contributions.",
      },
    ].map((feature) => (
      <motion.div
        className="feature-card"
        key={feature.title}
        variants={itemVariants}
        whileHover={
          shouldReduceMotion ? {} : { y: -8, scale: 1.03 }
        }
      >
        <span>{feature.icon}</span>
        <h3>{feature.title}</h3>
        <p>{feature.description}</p>
      </motion.div>
    ))}
  </div>
</motion.section>

      <footer>
        Built with React.js | GitHub REST API
      </footer>
    </motion.div>
  );
}

export default App;