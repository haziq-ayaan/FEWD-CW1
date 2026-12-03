import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Brand from "../components/common/Brand";
import FormField from "../components/common/FormField";
import useAuth from "../hooks/useAuth";
import usePageTitle from "../hooks/usePageTitle";
import { loginUser, registerUser } from "../services/api";

// Same rules as the server, checked here first so users get instant feedback.
// The server checks again because client-side checks can be bypassed.
const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,30}$/;
const MIN_PASSWORD_LENGTH = 8;

export default function RegisterPage() {
  usePageTitle("Create account");
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const usernameRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const validate = () => {
    const found = {};
    if (!USERNAME_PATTERN.test(form.username.trim())) {
      found.username = "Use 3-30 letters, numbers or underscores";
    }
    if (form.password.length < MIN_PASSWORD_LENGTH) {
      found.password = `Use at least ${MIN_PASSWORD_LENGTH} characters`;
    }
    if (form.confirm !== form.password) {
      found.confirm = "Passwords don't match";
    }
    return found;
  };

  const focusFirstError = (found) => {
    const refs = { username: usernameRef, password: passwordRef, confirm: confirmRef };
    const first = ["username", "password", "confirm"].find((f) => found[f]);
    if (first) refs[first].current?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusFirstError(found);
      return;
    }

    setSubmitting(true);
    const credentials = { username: form.username.trim(), password: form.password };
    try {
      await registerUser(credentials);
      // Log the new user straight in rather than making them type it all again
      const data = await loginUser(credentials);
      login(data.token, data.user);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      // Show field errors from the server (e.g. "username already taken")
      if (Object.keys(err.fieldErrors || {}).length > 0) {
        setErrors(err.fieldErrors);
        focusFirstError(err.fieldErrors);
      } else {
        setFormError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page" id="main-content">
      <div className="card auth-card">
        <Brand to="/login" />
        <h1>Create your account</h1>
        <p className="subtitle">Organise your study tasks and never miss a deadline.</p>

        {formError && (
          <div className="alert alert-error" role="alert">
            <p>{formError}</p>
          </div>
        )}

        <form className="form" onSubmit={handleSubmit} noValidate>
          <FormField
            id="username"
            label="Username"
            hint="3-30 characters: letters, numbers or underscores"
            autoComplete="username"
            value={form.username}
            onChange={handleChange}
            error={errors.username}
            ref={usernameRef}
            required
          />
          <FormField
            id="password"
            label="Password"
            type="password"
            hint={`At least ${MIN_PASSWORD_LENGTH} characters`}
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            ref={passwordRef}
            required
          />
          <FormField
            id="confirm"
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            value={form.confirm}
            onChange={handleChange}
            error={errors.confirm}
            ref={confirmRef}
            required
          />
          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </main>
  );
}
