import { useState } from "react";
import { Eye, EyeOff, ShieldCheck, Zap } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import { roleHome } from "../../utils/statusHelpers.js";
import Button from "../../components/common/Button.jsx";
import "./LoginPage.css";

function safeDestination(from, role) {
  const home = roleHome[role] || "/login";
  const base = home.split("/")[1];
  return from && (from === `/${base}` || from.startsWith(`/${base}/`))
    ? from
    : home;
}

export default function LoginPage() {
  const { signIn, resetPassword, authError } = useWorkspace();
  const navigate = useNavigate();
  const location = useLocation();
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [resetting, setResetting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setError("");
    setMessage("");

    if (!email.includes("@") || !password) {
      setError("Enter a valid email and password to continue.");
      return;
    }

    setBusy(true);
    try {
      const profile = await signIn(email, password);
      navigate(safeDestination(location.state?.from, profile.role), {
        replace: true,
      });
    } catch (err) {
      setError(
        err.message ||
          "Sign in failed. Check your email and password, then try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  const forgotPassword = async () => {
    setError("");
    setMessage("");

    if (!email.includes("@")) {
      setError("Enter your email address first, then request a reset link.");
      return;
    }

    setResetting(true);
    try {
      await resetPassword(email);
      setMessage(
        "If an account exists for that email, a password reset link has been sent. Check your inbox and spam folder.",
      );
    } catch (err) {
      setError(err.message || "The password reset email could not be sent.");
    } finally {
      setResetting(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-brand-side">
        <Link to="/" className="landing-brand">
          <span className="brand-symbol">
            <Zap size={18} />
          </span>
          fix<span>flow</span>
        </Link>

        <div className="auth-side-copy">
          <div className="section-kicker">
            ONE CLEAR FLOW FOR FACILITIES
          </div>

          <h1>
            Good work starts
            <br />
            with a clear handoff.
          </h1>

          <p>
            Explore how maintenance requests move between the people who
            report, coordinate, and repair.
          </p>

          <div className="auth-side-note">
            <ShieldCheck size={16} />
            One shared space for requests, teams, and repairs.
          </div>
        </div>

        <span className="auth-side-footer">
          © 2026 FixFlow · Maintenance Management
        </span>
      </div>

      <div className="auth-form-side">
        <div className="auth-card">
          <div className="auth-heading">
            <span className="auth-icon">
              <Zap size={17} />
            </span>

            <h2>Welcome back</h2>
            <p>Sign in to your FixFlow workspace.</p>
          </div>

          <form onSubmit={submit} className="auth-form">
            <label className="form-field">
              <span>Email address</span>
              <input
                className="input"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@organization.com"
                autoComplete="email"
                required
              />
            </label>

            <label className="form-field">
              <span>Password</span>

              <div className="password-input">
                <input
                  className="input"
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShow((value) => !value)}
                  aria-label={show ? "Hide password" : "Show password"}
                >
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            <div className="auth-options">
              <label>
                <input type="checkbox" defaultChecked />
                Keep me signed in
              </label>

              <button
                type="button"
                className="text-action"
                onClick={forgotPassword}
                disabled={resetting}
              >
                {resetting ? "Sending…" : "Forgot password?"}
              </button>
            </div>

            {(error || authError) && (
              <div className="auth-error" role="alert">
                {error || authError}
              </div>
            )}

            {message && (
              <div className="auth-success" role="status">
                {message}
              </div>
            )}

            <Button type="submit" className="auth-submit" disabled={busy}>
              {busy ? "Signing in…" : "Log in to FixFlow"}
            </Button>
          </form>

          <p className="auth-signup">
            New to FixFlow?{" "}
            <Link to="/signup">Create an account</Link>
          </p>

          <p className="auth-disclaimer">
            Your workspace and permissions are assigned by your FixFlow
            profile.
          </p>
        </div>
      </div>
    </main>
  );
}
