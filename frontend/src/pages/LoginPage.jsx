import { useState } from "react";
import { Link } from "react-router-dom";

import FormField from "../components/FormField";
import { useAuth } from "../hooks/useAuth";
import { extractErrors } from "../services/errors";

export default function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({ fields: {}, general: "" });
  const [submitting, setSubmitting] = useState(false);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setErrors({ fields: {}, general: "" });
    try {
      await login(form.email.trim(), form.password);
      // GuestRoute sends the student on to the page they were trying to open
    } catch (error) {
      if (error.response?.status === 401) {
        setErrors({ fields: {}, general: "Incorrect email or password." });
      } else {
        setErrors(extractErrors(error));
      }
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-card card">
      <h1>Welcome back</h1>
      <p className="muted">Log in with your college email.</p>

      <form onSubmit={handleSubmit} className="form" noValidate>
        {errors.general && (
          <div className="alert alert--error" role="alert">
            {errors.general}
          </div>
        )}
        <FormField
          label="College email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={update}
          error={errors.fields.email}
          required
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={update}
          error={errors.fields.password}
          required
        />
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p className="auth-card__footer muted">
        New to CampusConnect? <Link to="/register">Create an account</Link>
      </p>
    </section>
  );
}