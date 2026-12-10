import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Zap } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import Button from "../../components/common/Button.jsx";
import "./SignupPage.css";

export default function SignupPage() {
  const { signUp } = useWorkspace();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setError("");
    setMessage("");

    if (
      form.name.trim().length < 2 ||
      !form.email.includes("@") ||
      form.password.length < 6
    ) {
      setError(
        "Add your name, a valid email, and a password of at least 6 characters.",
      );
      return;
    }

    if (form.password !== form.confirm) {
      setError("Your passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const result = await signUp({
        fullName: form.name,
        email: form.email,
        password: form.password,
      });
      if (result.needsConfirmation) {
        setMessage(
          "Account created. Check your email to confirm your address, then sign in with your new account.",
        );
        setForm({ name: "", email: "", password: "", confirm: "" });
      } else {
        setMessage("Account created. Opening your requester workspace…");
        navigate("/requester/dashboard", { replace: true });
      }
    } catch (err) {
      setError(
        err.message ||
          "Your account could not be created. Please check your details and try again.",
      );
    } finally {
      setBusy(false);
    }
  };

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
          Already have an account? <Link to="/login">Log in</Link>
        </span>
      </div>
      <section className="signup-card">
        <div className="auth-heading">
          <span className="auth-icon">
            <Zap size={17} />
          </span>
          <h2>Create your FixFlow account</h2>
          <p>Report and follow maintenance issues at your facilities.</p>
        </div>
        <form className="signup-form" onSubmit={submit}>
          <label className="form-field">
            <span>Full name</span>
            <input
              className="input"
              name="name"
              value={form.name}
              onChange={update}
              placeholder="Enter your full name"
              autoComplete="name"
              required
            />
          </label>
          <label className="form-field">
            <span>Email address</span>
            <input
              className="input"
              type="email"
              name="email"
              value={form.email}
              onChange={update}
              placeholder="you@organization.com"
              autoComplete="email"
              required
            />
          </label>
          <div className="signup-two">
            <label className="form-field">
              <span>Password</span>
              <input
                className="input"
                type="password"
                name="password"
                value={form.password}
                onChange={update}
                placeholder="At least 6 characters"
                autoComplete="new-password"
                required
              />
            </label>
            <label className="form-field">
              <span>Confirm password</span>
              <input
                className="input"
                type="password"
                name="confirm"
                value={form.confirm}
                onChange={update}
                placeholder="Enter it again"
                autoComplete="new-password"
                required
              />
            </label>
          </div>
          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}
          {message && (
            <div className="auth-success" role="status">
              {message}
            </div>
          )}
          <Button type="submit" className="auth-submit" disabled={busy}>
            {busy ? "Creating account…" : "Create account"}
          </Button>
        </form>
        <p className="signup-note">
          Public accounts are created with the requester role. Staff accounts
          are provisioned by a FixFlow administrator.
        </p>
      </section>
    </main>
  );
}
