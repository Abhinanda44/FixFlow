import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Shield,
  Sparkles,
  Wrench,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../../components/common/Button.jsx";
import "./LandingPage.css";
const features = [
  {
    icon: Sparkles,
    title: "A clearer first report",
    body: "Turn a rough description into a more useful starting point. Suggested details stay editable and in your hands.",
  },
  {
    icon: Shield,
    title: "Recommendations you can explain",
    body: "See the skill match, availability, and workload behind a technician suggestion. Managers stay in control.",
  },
  {
    icon: ClipboardCheck,
    title: "One visible path to done",
    body: "Keep requesters, coordinators, and technicians aligned with updates that make the next step clear.",
  },
];
const steps = [
  [
    "01",
    "Report the issue",
    "Share what happened and where. FixFlow prompts for useful context.",
  ],
  [
    "02",
    "Review and route",
    "Facilities reviews urgency, checks for similar reports, and assigns the right work.",
  ],
  [
    "03",
    "Repair and update",
    "Technicians track the job; requesters can follow progress through resolution.",
  ],
];
export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="landing-page">
      <header className="landing-nav">
        <Link to="/" className="landing-brand">
          <span className="brand-symbol">
            <Zap size={18} />
          </span>
          fix<span>flow</span>
        </Link>
        <nav className={`landing-nav-links ${menuOpen ? "mobile-open" : ""}`}>
          <Link to="/" onClick={() => setMenuOpen(false)}>
            Home
          </Link>
          <a href="#features" onClick={() => setMenuOpen(false)}>
            Features
          </a>
          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>
            How it works
          </a>
          <Link to="/login" onClick={() => setMenuOpen(false)}>
            Login
          </Link>
        </nav>
        <div className="landing-actions">
          <Button variant="ghost" to="/login">
            Log in
          </Button>
          <Button size="sm" to="/signup">
            Get started <ArrowRight size={14} />
          </Button>
          <button
            className="landing-menu"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((value) => !value)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>
      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <div className="hero-kicker">
              <span className="kicker-dot" />
              MAINTENANCE, WITH A CLEAR NEXT STEP
            </div>
            <h1>
              Small issues deserve
              <br />
              <em>a better flow.</em>
            </h1>
            <p className="hero-lede">
              FixFlow brings maintenance reports, facility teams, and repair
              updates together—so every issue has a clear path from first note
              to fixed.
            </p>
            <div className="hero-ctas">
              <Button size="lg" to="/signup">
                Get started <ArrowRight size={16} />
              </Button>
              <Button size="lg" variant="secondary" to="/login">
                <span className="play-dot">▶</span>Sign in
              </Button>
            </div>
            <div className="hero-proof">
              <span>
                <CheckCircle2 size={14} />
                For the people who report, coordinate, and repair
              </span>
              <b>Built for real facility teams</b>
            </div>
          </div>
          <div className="hero-visual">
            <div className="visual-glow" />
            <div className="dashboard-preview">
              <div className="preview-sidebar">
                <span className="preview-logo">
                  <Zap size={12} /> fixflow
                </span>
                <span className="preview-nav active">
                  <span />
                  Overview
                </span>
                <span className="preview-nav">
                  <span />
                  Requests
                </span>
                <span className="preview-nav">
                  <span />
                  Work orders
                </span>
                <span className="preview-nav">
                  <span />
                  Locations
                </span>
                <div className="preview-avatar">FF</div>
              </div>
              <div className="preview-main">
                <div className="preview-top">
                  <span>Facilities maintenance overview</span>
                  <span className="preview-user">
                    FF <b>FixFlow workspace</b>
                  </span>
                </div>
                <div className="preview-title">
                  <div>
                    <small>YOUR WORKSPACE</small>
                    <h3>A clear view of every request</h3>
                  </div>
                  <span>+ New request</span>
                </div>
                <div className="preview-stats">
                  <div>
                    <small>Open requests</small>
                    <b>00</b>
                    <i>Requests appear here</i>
                  </div>
                  <div>
                    <small>Needs review</small>
                    <b>00</b>
                    <i className="gold">Awaiting review</i>
                  </div>
                  <div>
                    <small>Resolved</small>
                    <b>00</b>
                    <i>Resolved work</i>
                  </div>
                </div>
                <div className="preview-lower">
                  <div className="preview-chart">
                    <div className="preview-chart-head">
                      <b>Request activity</b>
                      <small>Last 6 months</small>
                    </div>
                    <div className="chart-area">
                      <span />
                      <span />
                      <span />
                      <span />
                      <span />
                      <span />
                      <span />
                      <span />
                      <span />
                      <span />
                      <span />
                      <span />
                    </div>
                    <div className="chart-months">
                      <small>JUL</small>
                      <small>AUG</small>
                      <small>SEP</small>
                      <small>OCT</small>
                      <small>NOV</small>
                      <small>DEC</small>
                    </div>
                  </div>
                  <div className="preview-queue">
                    <div>
                      <b>Needs attention</b>
                      <small>
                        See all <ArrowUpRight size={10} />
                      </small>
                    </div>
                    <p>
                      <i className="queue-orange" />
                      <span>Unassigned requests</span>
                      <b>00</b>
                    </p>
                    <p>
                      <i className="queue-red" />
                      <span>High priority</span>
                      <b>00</b>
                    </p>
                    <p>
                      <i className="queue-blue" />
                      <span>Awaiting review</span>
                      <b>00</b>
                    </p>
                  </div>
                </div>
              </div>
              <div className="floating-ai">
                <span>
                  <Sparkles size={14} />
                </span>
                <div>
                  <b>Intake details, organized</b>
                  <small>Location and context in one place</small>
                </div>
                <CheckCircle2 size={16} />
              </div>
              <div className="floating-status">
                <span className="status-pulse" /> Workflow stays in sync
              </div>
            </div>
          </div>
        </section>
        <section id="features" className="feature-section">
          <div className="section-kicker">
            A SMALLER GAP BETWEEN REPORT AND REPAIR
          </div>
          <div className="feature-heading">
            <h2>
              Make the work easier
              <br />
              to move forward.
            </h2>
            <p>
              One shared workflow gives every person the context and visibility
              they need—without making routine maintenance feel complicated.
            </p>
          </div>
          <div className="feature-cards">
            {features.map((feature, index) => (
              <article className="feature-card" key={feature.title}>
                <div className={`feature-icon feature-icon-${index}`}>
                  <feature.icon size={19} />
                </div>
                <span className="feature-number">0{index + 1}</span>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
                <a href="#how-it-works">
                  See how it works <ArrowRight size={13} />
                </a>
              </article>
            ))}
          </div>
        </section>
        <section id="how-it-works" className="workflow-section">
          <div>
            <div className="section-kicker">A SIMPLE, ACCOUNTABLE LOOP</div>
            <h2>
              From first report
              <br />
              to resolved.
            </h2>
            <p>
              Clear handoffs keep everyone moving. FixFlow helps the right
              person take the next step while people who reported the issue stay
              informed.
            </p>
            <Button variant="secondary" to="/login">
              Sign in to FixFlow <ArrowRight size={15} />
            </Button>
          </div>
          <div className="step-list">
            {steps.map(([num, title, body]) => (
              <div className="step-row" key={num}>
                <span>{num}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="roles-section">
          <div className="roles-intro">
            <div className="section-kicker">BUILT AROUND PEOPLE</div>
            <h2>
              One workflow.
              <br />
              Three clear roles.
            </h2>
            <p>
              Everyone sees the information and actions that are relevant to
              their part of the repair.
            </p>
          </div>
          <div className="role-cards">
            <article>
              <span className="role-symbol requester-symbol">
                <ClipboardCheck size={18} />
              </span>
              <h3>Requester</h3>
              <p>
                Report an issue, add helpful context, and follow every update.
              </p>
              <span className="role-detail">
                Students · employees · residents
              </span>
            </article>
            <article>
              <span className="role-symbol manager-symbol">
                <Shield size={18} />
              </span>
              <h3>Facility manager</h3>
              <p>
                Review requests, set priority, assign work, and spot what needs
                attention.
              </p>
              <span className="role-detail">Facilities · operations leads</span>
            </article>
            <article>
              <span className="role-symbol technician-symbol">
                <Wrench size={18} />
              </span>
              <h3>Technician</h3>
              <p>
                See a focused work queue, update progress, and record the
                repair.
              </p>
              <span className="role-detail">Maintenance · service teams</span>
            </article>
          </div>
        </section>
        <section className="closing-cta">
          <div>
            <span className="section-kicker">A BETTER HANDOFF STARTS HERE</span>
            <h2>
              Give every request
              <br />a clear next step.
            </h2>
          </div>
          <Button size="lg" to="/signup">
            Get started <ArrowRight size={16} />
          </Button>
        </section>
      </main>
      <footer className="landing-footer">
        <Link to="/" className="landing-brand">
          <span className="brand-symbol">
            <Zap size={16} />
          </span>
          fix<span>flow</span>
        </Link>
        <span>Maintenance, with a clear next step.</span>
        <div>
          <a href="#features">Features</a>
          <Link to="/login">Sign in</Link>
          <a href="#how-it-works">How it works</a>
        </div>
        <small>© 2026 FixFlow. Maintenance management.</small>
      </footer>
    </div>
  );
}
