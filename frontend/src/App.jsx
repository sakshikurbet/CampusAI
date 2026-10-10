import { useState } from "react";
import "./App.css";
import { loginUser } from "./services/api";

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

      if (actualRole?.toLowerCase() !== role.toLowerCase()) {
        setLoginError(
          `This account is not authorized for the ${role} dashboard.`
        );
        return;
      }

      localStorage.setItem("campusai_token", data.access_token);
      localStorage.setItem("campusai_role", actualRole);

      setLoggedIn(true);
      setActive("Overview");
      setPassword("");
    } catch (error) {
      setLoginError(
        error.message || "Unable to log in. Check your connection and credentials."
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
            <div className="avatar">{role === "Admin" ? "A" : "S"}</div>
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
                    {role === "Admin" ? "Management tools" : "Your campus tools"}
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
                    Login is connected to the API. Announcements, documents,
                    live placement data, AI answers and navigation need their
                    respective backend integrations before they will work.
                  </p>
                </div>
              </div>
            </>
          )}

          {active === "Placement Assistance" && role === "Student" && (
            <PlacementPage />
          )}

          {active === "Placement Management" && role === "Admin" && (
            <AdminPlacementPage />
          )}

          {active !== "Overview" &&
            active !== "Placement Assistance" &&
            active !== "Placement Management" && (
              <div className="placeholder-panel">
                <div className="placeholder-icon">✧</div>
                <h2>{active}</h2>
                <p>
                  This section is displayed in the frontend. Its backend
                  functionality will be connected in the next development step.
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
