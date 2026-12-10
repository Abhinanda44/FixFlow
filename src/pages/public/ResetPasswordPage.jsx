import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Zap } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import { roleHome } from "../../utils/statusHelpers.js";
import Button from "../../components/common/Button.jsx";
import LoadingState from "../../components/common/LoadingState.jsx";
import "./SignupPage.css";

export default function ResetPasswordPage() {
  const { status, role, session, updatePassword } = useWorkspace();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setError("");

    if (password.length < 6) {
      setError("Choose a password of at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Your passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      await updatePassword(password);
      navigate(role && roleHome[role] ? roleHome[role] : "/login", {
        replace: true,
      });
    } catch (err) {
      setError(
        err.message ||
          "Your password could not be updated. Request a new reset link and try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  if (status === "loading") {
    return (
      <main className="signup-page">
        <LoadingState label="Verifying your reset link…" />
      </main>
    );
  }

  const hasRecoverySession = Boolean(session);

  return (
    <main className="signup-page">
      <div className="signup-top">
        <Link to="/" className="landing-brand">
          <span className="brand-symbol">
            <Zap size={18} />
          </span>
          fix<span>flow</span>
        </Link>
        <span>
          Remembered it? <Link to="/login">Log in</Link>
        </span>
      </div>
      <section className="signup-card">
        <div className="auth-heading">
          <span className="auth-icon">
            <Zap size={17} />
          </span>
          <h2>Set a new password</h2>
          <p>
            {hasRecoverySession
              ? "Choose a new password for your FixFlow account."
              : "Open the reset link from your email to continue."}
          </p>
        </div>
        {hasRecoverySession ? (
          <form className="signup-form" onSubmit={submit}>
            <label className="form-field">
              <span>New password</span>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 6 characters"
                autoComplete="new-password"
                required
              />
            </label>
            <label className="form-field">
              <span>Confirm new password</span>
              <input
                className="input"
                type="password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                placeholder="Enter it again"
                autoComplete="new-password"
                required
              />
            </label>
            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}
            <Button type="submit" className="auth-submit" disabled={busy}>
              {busy ? "Updating…" : "Update password"}
            </Button>
          </form>
        ) : (
          <div className="auth-error" role="alert">
            This reset link is missing or has expired.{" "}
            <Link to="/login">Request a new one</Link>.
          </div>
        )}
      </section>
    </main>
  );
}
