import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Brand from "../components/common/Brand";
import FormField from "../components/common/FormField";
import useAuth from "../hooks/useAuth";
import usePageTitle from "../hooks/usePageTitle";
import { loginUser } from "../services/api";

export default function LoginPage() {
  usePageTitle("Log in");
  const { login, sessionExpired } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Controlled form: React state is the single source of truth (Lecture 5)
  const [form, setForm] = useState({ username: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // useRef gives access to the <form> DOM element, so we can move focus to a field
  const formRef = useRef(null);
  const focusField = (id) => formRef.current?.querySelector(`#${id}`)?.focus();

  // Message passed from the register page, e.g. "Account created"
  const notice = location.state?.notice;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
    // Clear a field's error as soon as the user starts fixing it
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const validate = () => {
    const found = {};
    if (!form.username.trim()) found.username = "Enter your username";
    if (!form.password) found.password = "Enter your password";
    return found;
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // stop the browser doing a full page reload
    setFormError("");

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      // Move focus to the first problem so keyboard/screen reader users find it
      focusField(found.username ? "username" : "password");
      return;
    }

    setSubmitting(true);
    try {
      const data = await loginUser({
        username: form.username.trim(),
        password: form.password,
      });
      login(data.token, data.user);
      // Go back to the page they originally asked for, or the task list
      const destination = location.state?.from?.pathname || "/dashboard";
      navigate(destination, { replace: true });
    } catch (err) {
      setFormError(err.message);
      setForm((current) => ({ ...current, password: "" }));
      focusField("password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page" id="main-content">
      <div className="card auth-card">
        <Brand to="/login" />
        <h1>Welcome back</h1>
        <p className="subtitle">Log in to see your study tasks and deadlines.</p>

        {sessionExpired && !formError && (
          <div className="alert alert-info" role="status">
            <p>Your session has expired. Please log in again.</p>
          </div>
        )}
        {notice && !formError && (
          <div className="alert alert-success" role="status">
            <p>{notice}</p>
          </div>
        )}
        {formError && (
          <div className="alert alert-error" role="alert">
            <p>{formError}</p>
          </div>
        )}

        <form ref={formRef} className="form" onSubmit={handleSubmit} noValidate>
          <FormField
            id="username"
            label="Username"
            autoComplete="username"
            value={form.username}
            onChange={handleChange}
            error={errors.username}
            required
          />
          <FormField
            id="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            required
          />
          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="auth-switch">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </main>
  );
}
