
import { useState, useEffect } from "react";
import "./App.css";
import {
  loginUser,
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  sendAIMessage,
} from "./services/api";

const studentMenu = [
  { name: "Overview", icon: "▦" },
  { name: "AI Assistant", icon: "✧" },
  { name: "Announcements", icon: "◉" },
  { name: "Events", icon: "▣" },
  { name: "Placement Assistance", icon: "▤" },
  { name: "Campus Navigator", icon: "⌖" },
  { name: "Documents", icon: "▧" },
];

const adminMenu = [
  { name: "Overview", icon: "▦" },
  { name: "Manage Announcements", icon: "◉" },
  { name: "Manage Events", icon: "▣" },
  { name: "Placement Management", icon: "▤" },
  { name: "Manage Documents", icon: "▧" },
];

function App() {
  const [role, setRole] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [active, setActive] = useState("Overview");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);

  const menu = role === "Admin" ? adminMenu : studentMenu;

  async function handleLogin(event) {
    event.preventDefault();
    setLoginError("");
    setLoading(true);

    try {
      const data = await loginUser(email.trim(), password);
      const actualRole = data.user?.role;

      if (
        !actualRole ||
        actualRole.toLowerCase() !== role.toLowerCase()
      ) {
        setLoginError(
          `This account is not authorized for the ${role} dashboard.`
        );
        return;
      }

      localStorage.setItem("campusai_token", data.access_token);
      localStorage.setItem("campusai_role", actualRole);

      setRole(actualRole);
      setLoggedIn(true);
      setActive("Overview");
      setPassword("");
    } catch (error) {
      setLoginError(
        error.message ||
          "Unable to log in. Check your connection and credentials."
      );
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("campusai_token");
    localStorage.removeItem("campusai_role");

    setLoggedIn(false);
    setRole("");
    setActive("Overview");
    setEmail("");
    setPassword("");
    setLoginError("");
  }

  if (!loggedIn || !role) {
    return (
      <div className="login-page">
        <div className="login-decoration decoration-one" />
        <div className="login-decoration decoration-two" />

        <div className="login-card">
          <div className="login-brand">
            <div className="brand-logo">C</div>
            <div>
              <h1>CampusAI</h1>
              <p>INTELLIGENT COLLEGE ASSISTANT</p>
            </div>
          </div>

          <div className="login-heading">
            <span className="eyebrow">KLS GIT · BELAGAVI</span>
            <h2>{role ? `${role} Login` : "Welcome to CampusAI"}</h2>
            <p>
              {role
                ? `Sign in to access your ${role.toLowerCase()} workspace.`
                : "Choose your account type to continue."}
            </p>
          </div>

          {!role ? (
            <div className="role-options">
              <button
                type="button"
                className="role-card"
                onClick={() => {
                  setRole("Student");
                  setLoginError("");
                }}
              >
                <div className="role-icon student-icon">♙</div>
                <div>
                  <strong>Student Login</strong>
                  <p>
                    Access college information and placement assistance.
                  </p>
                </div>
                <span className="role-arrow">→</span>
              </button>

              <button
                type="button"
                className="role-card"
                onClick={() => {
                  setRole("Admin");
                  setLoginError("");
                }}
              >
                <div className="role-icon admin-icon">♙</div>
                <div>
                  <strong>Administrator Login</strong>
                  <p>Manage official college information and resources.</p>
                </div>
                <span className="role-arrow">→</span>
              </button>
            </div>
          ) : (
            <form className="login-form" onSubmit={handleLogin}>
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                required
              />

              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />

              {loginError && (
                <div className="login-error" role="alert">
                  {loginError}
                </div>
              )}

              <button
                className="login-submit"
                type="submit"
                disabled={loading}
              >
                {loading ? "Signing in..." : `Sign in as ${role}`}
                <span>→</span>
              </button>

              <button
                className="back-button"
                type="button"
                onClick={() => {
                  setRole("");
                  setLoginError("");
                  setPassword("");
                }}
              >
                ← Choose a different account type
              </button>
            </form>
          )}

          <div className="login-footer">
            KLS Gogte Institute of Technology · Belagavi
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">C</div>
          <div>
            <h2>CampusAI</h2>
            <span>INTELLIGENT CAMPUS</span>
          </div>
        </div>

        <div className="college-label">YOUR INSTITUTION</div>

        <div className="college-name">
          <div className="college-icon">G</div>
          <div>
            <strong>KLS Gogte Institute</strong>
            <small>Belagavi, Karnataka</small>
          </div>
        </div>

        <div className="menu-label">WORKSPACE</div>

        <nav className="nav-menu">
          {menu.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${
                active === item.name ? "selected" : ""
              }`}
              onClick={() => setActive(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="online-dot" />
          <div>
            <strong>{role} workspace</strong>
            <small>Connected to CampusAI</small>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> {active}
          </div>

          <div className="top-actions">
            <span className="user-role-pill">{role}</span>
            <div className="avatar">
              {role === "Admin" ? "A" : "S"}
            </div>
            <button className="logout-button" onClick={logout}>
              Log out
            </button>
          </div>
        </header>

        <section className="content">
          {active === "Overview" && (
            <>
              <div className="welcome-row">
                <div>
                  <div className="eyebrow">KLS GIT · BELAGAVI</div>
                  <h1>
                    {role === "Admin"
                      ? "Welcome, Administrator."
                      : "Your campus, connected."}
                  </h1>
                  <p>
                    {role === "Admin"
                      ? "Manage campus information from one workspace."
                      : "Your intelligent college companion, all in one place."}
                  </p>
                </div>

                <div className="date-chip">✦ CampusAI Workspace</div>
              </div>

              <div className="hero-card">
                <div className="hero-content">
                  <div className="hero-badge">
                    ✧{" "}
                    {role === "Admin"
                      ? "ADMIN WORKSPACE"
                      : "YOUR AI CAMPUS COMPANION"}
                  </div>

                  <h2>
                    {role === "Admin" ? (
                      <>
                        Manage your campus. <em>Simply.</em>
                      </>
                    ) : (
                      <>
                        Everything about your campus. <em>One place.</em>
                      </>
                    )}
                  </h2>

                  <p>
                    {role === "Admin"
                      ? "Organize announcements, events, documents and placement information."
                      : "Ask questions, discover campus information, explore placements and find locations."}
                  </p>

                  {role === "Student" && (
                    <button
                      className="hero-button"
                      onClick={() => setActive("AI Assistant")}
                    >
                      Explore AI Assistant <span>→</span>
                    </button>
                  )}
                </div>

                <div className="hero-art" aria-hidden="true">
                  <div className="orbit orbit-one" />
                  <div className="orbit orbit-two" />
                  <div className="ai-core">
                    <span>✧</span>
                    <strong>AI</strong>
                  </div>
                  <div className="floating-card floating-top">
                    ✦ Smart answers
                  </div>
                  <div className="floating-card floating-bottom">
                    ⌖ Campus discovery
                  </div>
                </div>
              </div>

              <div className="section-heading">
                <div>
                  <h2>
                    {role === "Admin"
                      ? "Management tools"
                      : "Your campus tools"}
                  </h2>
                  <p>Choose a service to continue.</p>
                </div>
              </div>

              <div className="tool-grid">
                {(role === "Admin"
                  ? [
                      [
                        "Manage Announcements",
                        "Publish and manage official notices.",
                        "orange",
                      ],
                      [
                        "Manage Events",
                        "Maintain college event information.",
                        "purple",
                      ],
                      [
                        "Placement Management",
                        "Manage verified placement updates.",
                        "blue",
                      ],
                      [
                        "Manage Documents",
                        "Organize college PDFs and resources.",
                        "green",
                      ],
                    ]
                  : [
                      [
                        "AI Assistant",
                        "Ask questions about college information.",
                        "purple",
                      ],
                      [
                        "Announcements",
                        "Find important notices and updates.",
                        "orange",
                      ],
                      [
                        "Placement Assistance",
                        "Explore placements and prepare for recruitment.",
                        "blue",
                      ],
                      [
                        "Campus Navigator",
                        "Explore campus locations and directions.",
                        "green",
                      ],
                    ]
                ).map(([name, description, color]) => (
                  <button
                    className="tool-card"
                    key={name}
                    onClick={() => setActive(name)}
                  >
                    <div className={`tool-icon ${color}`}>✧</div>
                    <h3>{name}</h3>
                    <p>{description}</p>
                    <span className="tool-link">Open section ↗</span>
                  </button>
                ))}
              </div>

              <div className="notice">
                <div className="notice-icon">i</div>
                <div>
                  <strong>CampusAI development status</strong>
                  <p>
                    Login and announcements are connected to the backend.
                    The FAQ assistant uses predefined responses. Documents,
                    live placement data and navigation still need their
                    respective integrations.
                  </p>
                </div>
              </div>
            </>
          )}

          {active === "AI Assistant" && role === "Student" && (
            <AIAssistantPage />
          )}

          {active === "Placement Assistance" && role === "Student" && (
            <PlacementPage />
          )}

          {active === "Placement Management" && role === "Admin" && (
            <AdminPlacementPage />
          )}

          {active === "Announcements" && role === "Student" && (
            <AnnouncementsPage role={role} />
          )}

          {active === "Manage Announcements" && role === "Admin" && (
            <AnnouncementsPage role={role} />
          )}

          {active !== "Overview" &&
            active !== "AI Assistant" &&
            active !== "Placement Assistance" &&
            active !== "Placement Management" &&
            active !== "Announcements" &&
            active !== "Manage Announcements" && (
              <div className="placeholder-panel">
                <div className="placeholder-icon">✧</div>
                <h2>{active}</h2>
                <p>
                  This section is displayed in the frontend. Its backend
                  functionality will be connected in a later development step.
                </p>
                <button
                  className="hero-button"
                  onClick={() => setActive("Overview")}
                >
                  Back to overview <span>→</span>
                </button>
              </div>
            )}

          <footer className="footer">
            <span>CampusAI · Built for KLS GIT</span>
            <span>Intelligent College Assistant</span>
          </footer>
        </section>
      </main>
    </div>
  );
}

function AIAssistantPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I'm the CampusAI Assistant. Ask me about CampusAI, announcements, placement assistance, events or documents.",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("campusai_token");

  const suggestions = [
    "What can you do?",
    "How does placement assistance work?",
    "How can I find college announcements?",
    "Tell me about KLS GIT.",
  ];

  async function handleSend(event, suggestedQuestion) {
    if (event) event.preventDefault();

    const question = (suggestedQuestion ?? input).trim();

    if (!question || loading) return;

    if (!token) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    setInput("");
    setError("");
    setMessages((previous) => [
      ...previous,
      { role: "user", text: question },
    ]);
    setLoading(true);

    try {
      const data = await sendAIMessage(token, question);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: data.answer || "Sorry, I couldn't generate an answer.",
        },
      ]);
    } catch (err) {
      setError(
        err.message ||
          "Unable to contact CampusAI. Please check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="welcome-row">
        <div>
          <div className="eyebrow">YOUR CAMPUS COMPANION</div>
          <h1>AI Assistant</h1>
          <p>Ask questions and get answers from CampusAI.</p>
        </div>
      </div>

      <div className="placement-content">
        <div className="hero-badge">✧ CAMPUSAI FAQ ASSISTANT</div>
        <h2 style={{ marginTop: "12px" }}>How can I help you?</h2>
        <p>
          Start with one of these questions, or type your own below.
        </p>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            marginTop: "20px",
            marginBottom: "24px",
          }}
        >
          {suggestions.map((question) => (
            <button
              key={question}
              type="button"
              className="placement-tab"
              disabled={loading}
              onClick={() => handleSend(null, question)}
            >
              {question}
            </button>
          ))}
        </div>

        <div
          aria-live="polite"
          aria-label="Chat conversation"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            marginBottom: "24px",
          }}
        >
          {messages.map((message, index) => (
            <div
              key={`${index}-${message.role}`}
              style={{
                alignSelf:
                  message.role === "user" ? "flex-end" : "flex-start",
                maxWidth: "85%",
                padding: "14px 18px",
                borderRadius: "14px",
                background:
                  message.role === "user"
                    ? "var(--accent, #6654d9)"
                    : "var(--surface, #f3f2f8)",
                color:
                  message.role === "user"
                    ? "#ffffff"
                    : "var(--text-primary, #242238)",
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
                lineHeight: 1.6,
              }}
            >
              <strong
                style={{
                  display: "block",
                  fontSize: "12px",
                  marginBottom: "5px",
                  opacity: 0.8,
                }}
              >
                {message.role === "user" ? "You" : "CampusAI"}
              </strong>
              {message.text}
            </div>
          ))}

          {loading && (
            <div
              role="status"
              style={{
                alignSelf: "flex-start",
                padding: "12px 16px",
                borderRadius: "12px",
                background: "var(--surface, #f3f2f8)",
              }}
            >
              CampusAI is thinking...
            </div>
          )}
        </div>

        {error && (
          <div className="login-error" role="alert">
            {error}
          </div>
        )}

        <form
          onSubmit={(event) => handleSend(event)}
          style={{
            display: "flex",
            alignItems: "stretch",
            gap: "10px",
            flexWrap: "wrap",
            marginTop: "12px",
          }}
        >
          <input
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask CampusAI a question..."
            aria-label="Your question"
            maxLength={2000}
            disabled={loading}
            required
            style={{
              flex: "1 1 240px",
              minWidth: 0,
            }}
          />

          <button
            className="login-submit"
            type="submit"
            disabled={loading || !input.trim()}
            style={{
              width: "auto",
              minWidth: "110px",
              alignSelf: "stretch",
            }}
          >
            {loading ? "Sending..." : "Send →"}
          </button>
        </form>

        <p style={{ marginTop: "18px", fontSize: "13px" }}>
          Note: This version uses predefined FAQ responses. College-specific
          document search and advanced AI/RAG will be added in a later phase.
        </p>
      </div>
    </>
  );
}

function AnnouncementsPage({ role }) {
  const [announcements, setAnnouncements] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const token = localStorage.getItem("campusai_token");
  const isAdmin = role === "Admin";

  async function loadAnnouncements() {
    setLoading(true);
    setError("");

    try {
      const data = await getAnnouncements(token);
      setAnnouncements(data);
    } catch (err) {
      setError(err.message || "Unable to load announcements.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnnouncements();
  }, []);

  async function handlePublish(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setPublishing(true);

    try {
      await createAnnouncement(token, {
        title: title.trim(),
        content: content.trim(),
      });

      setTitle("");
      setContent("");
      setMessage("Announcement published successfully!");
      await loadAnnouncements();
    } catch (err) {
      setError(err.message || "Unable to publish announcement.");
    } finally {
      setPublishing(false);
    }
  }

  function startEditing(item) {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditContent(item.content);
    setMessage("");
    setError("");
  }

  function cancelEditing() {
    setEditingId(null);
    setEditTitle("");
    setEditContent("");
  }

  async function handleUpdate(event, id) {
    event.preventDefault();
    setMessage("");
    setError("");
    setSavingEdit(true);

    try {
      await updateAnnouncement(token, id, {
        title: editTitle.trim(),
        content: editContent.trim(),
      });

      setEditingId(null);
      setEditTitle("");
      setEditContent("");
      setMessage("Announcement updated successfully!");
      await loadAnnouncements();
    } catch (err) {
      setError(err.message || "Unable to update announcement.");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete(item) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setMessage("");
    setError("");
    setDeletingId(item.id);

    try {
      await deleteAnnouncement(token, item.id);

      if (editingId === item.id) {
        cancelEditing();
      }

      setMessage("Announcement deleted successfully!");
      await loadAnnouncements();
    } catch (err) {
      setError(err.message || "Unable to delete announcement.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <div className="welcome-row">
        <div>
          <div className="eyebrow">
            {isAdmin ? "ADMINISTRATION" : "CAMPUS UPDATES"}
          </div>

          <h1>
            {isAdmin ? "Manage Announcements" : "Announcements"}
          </h1>

          <p>
            {isAdmin
              ? "Publish, edit and delete official college notices."
              : "Stay updated with notices published by your college."}
          </p>
        </div>
      </div>

      {isAdmin && (
        <div className="placement-content">
          <h2 className="form-heading">
            Publish a new announcement
          </h2>

          <form
            className="login-form admin-notice-form"
            onSubmit={handlePublish}
          >
            <label htmlFor="announcement-title">
              Announcement title
            </label>

            <input
              id="announcement-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Important college notice"
              minLength={3}
              maxLength={150}
              required
            />

            <label htmlFor="announcement-content">
              Announcement details
            </label>

            <textarea
              id="announcement-content"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Enter the announcement details..."
              rows={5}
              minLength={5}
              maxLength={5000}
              required
            />

            <button
              className="login-submit"
              type="submit"
              disabled={publishing}
            >
              {publishing
                ? "Publishing..."
                : "Publish announcement"}
              <span>→</span>
            </button>
          </form>
        </div>
      )}

      {message && (
        <div className="notice" role="status">
          <div className="notice-icon">✓</div>
          <div>
            <strong>Success</strong>
            <p>{message}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="login-error" role="alert">
          {error}
        </div>
      )}

      <div className="section-heading">
        <div>
          <h2>Published announcements</h2>
          <p>Latest announcements saved in the database.</p>
        </div>

        <button
          type="button"
          className="hero-button"
          onClick={loadAnnouncements}
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh ↻"}
        </button>
      </div>

      {loading ? (
        <div className="placeholder-panel">
          <p>Loading announcements...</p>
        </div>
      ) : announcements.length === 0 ? (
        <div className="placeholder-panel">
          <div className="placeholder-icon">◉</div>
          <h2>No announcements yet</h2>
          <p>
            New announcements will appear here after they are published.
          </p>
        </div>
      ) : (
        <div className="placement-list">
          {announcements.map((item) => (
            <article
              className="placement-content"
              key={item.id}
            >
              {editingId === item.id ? (
                <>
                  <div className="eyebrow">EDIT ANNOUNCEMENT</div>

                  <form
                    className="login-form admin-notice-form"
                    onSubmit={(event) =>
                      handleUpdate(event, item.id)
                    }
                  >
                    <label htmlFor={`edit-title-${item.id}`}>
                      Announcement title
                    </label>

                    <input
                      id={`edit-title-${item.id}`}
                      value={editTitle}
                      onChange={(event) =>
                        setEditTitle(event.target.value)
                      }
                      minLength={3}
                      maxLength={150}
                      required
                    />

                    <label htmlFor={`edit-content-${item.id}`}>
                      Announcement details
                    </label>

                    <textarea
                      id={`edit-content-${item.id}`}
                      value={editContent}
                      onChange={(event) =>
                        setEditContent(event.target.value)
                      }
                      rows={5}
                      minLength={5}
                      maxLength={5000}
                      required
                    />

                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "10px",
                      }}
                    >
                      <button
                        className="login-submit"
                        type="submit"
                        disabled={savingEdit}
                      >
                        {savingEdit ? "Saving..." : "Save changes"}
                      </button>

                      <button
                        className="placement-tab"
                        type="button"
                        onClick={cancelEditing}
                        disabled={savingEdit}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <>
                  <div className="eyebrow">
                    {item.created_at
                      ? new Date(item.created_at).toLocaleString()
                      : "Campus announcement"}
                  </div>

                  <h2>{item.title}</h2>

                  <p style={{ whiteSpace: "pre-wrap" }}>
                    {item.content}
                  </p>

                  <p>
                    <small>
                      Published by: {item.created_by || "Administrator"}
                    </small>
                  </p>

                  {isAdmin && (
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "10px",
                        marginTop: "18px",
                      }}
                    >
                      <button
                        type="button"
                        className="hero-button"
                        onClick={() => startEditing(item)}
                        disabled={deletingId !== null}
                      >
                        ✏️ Edit
                      </button>

                      <button
                        type="button"
                        className="placement-tab"
                        onClick={() => handleDelete(item)}
                        disabled={deletingId !== null}
                      >
                        {deletingId === item.id
                          ? "Deleting..."
                          : "🗑️ Delete"}
                      </button>
                    </div>
                  )}
                </>
              )}
            </article>
          ))}
        </div>
      )}
    </>
  );
}

function PlacementPage() {
  const [tab, setTab] = useState("Opportunities");

  const sections = {
    Opportunities: {
      title: "Placement opportunities",
      description:
        "Verified company openings, eligibility requirements and recruitment notices will appear here when connected to the backend.",
      items: [
        "Recruitment announcements",
        "Company eligibility criteria",
        "Application links and deadlines",
      ],
    },
    Preparation: {
      title: "Prepare for placements",
      description:
        "Build your confidence with a structured placement preparation plan.",
      items: [
        "Aptitude and logical reasoning",
        "Coding and technical interview practice",
        "Resume preparation and project explanations",
        "HR interview questions and mock interviews",
      ],
    },
    Schedule: {
      title: "Placement schedule",
      description:
        "Verified placement drives and important dates will be shown here when available.",
      items: [
        "Pre-placement talks",
        "Application deadlines",
        "Online tests and interview dates",
      ],
    },
  };

  const selected = sections[tab];

  return (
    <>
      <div className="welcome-row">
        <div>
          <div className="eyebrow">CAREER DEVELOPMENT</div>
          <h1>Placement Assistance</h1>
          <p>
            Your starting point for placement information and career preparation.
          </p>
        </div>
      </div>

      <div className="placement-banner">
        <div>
          <span className="hero-badge">✦ CAREER WORKSPACE</span>
          <h2>Prepare today. Build your future.</h2>
          <p>
            Explore placement updates, strengthen your interview skills and get
            ready for recruitment.
          </p>
        </div>
        <div className="placement-banner-icon">↗</div>
      </div>

      <div className="placement-tabs">
        {Object.keys(sections).map((name) => (
          <button
            key={name}
            className={tab === name ? "placement-tab active" : "placement-tab"}
            onClick={() => setTab(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="placement-content">
        <div className="section-heading">
          <div>
            <h2>{selected.title}</h2>
            <p>{selected.description}</p>
          </div>
        </div>

        <div className="placement-list">
          {selected.items.map((item) => (
            <div className="placement-list-item" key={item}>
              <span className="placement-check">✓</span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="notice">
        <div className="notice-icon">i</div>
        <div>
          <strong>Verified information only</strong>
          <p>
            This section currently contains preparation guidance and
            placeholders. It does not yet display live company openings,
            salary packages or confirmed recruitment dates.
          </p>
        </div>
      </div>
    </>
  );
}

function AdminPlacementPage() {
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setMessage(
      "Preview only: this notice has not been saved. Database integration is still required."
    );
  }

  return (
    <>
      <div className="welcome-row">
        <div>
          <div className="eyebrow">ADMINISTRATION</div>
          <h1>Placement Management</h1>
          <p>Prepare placement notices for publication.</p>
        </div>
      </div>

      <div className="placement-content">
        <h2 className="form-heading">Create a placement notice</h2>

        <form
          className="login-form admin-notice-form"
          onSubmit={handleSubmit}
        >
          <label htmlFor="notice-title">Notice title</label>
          <input
            id="notice-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Campus recruitment announcement"
            required
          />

          <label htmlFor="notice-details">Notice details</label>
          <textarea
            id="notice-details"
            value={details}
            onChange={(event) => setDetails(event.target.value)}
            placeholder="Enter verified company, eligibility and deadline details"
            rows={6}
            required
          />

          <button className="login-submit" type="submit">
            Preview notice <span>→</span>
          </button>
        </form>

        {message && (
          <div className="login-error" role="status">
            {message}
          </div>
        )}
      </div>
    </>
  );
}

export default App;
