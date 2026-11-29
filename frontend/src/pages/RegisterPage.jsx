import { useState } from "react";
import { Link } from "react-router-dom";

import FormField from "../components/FormField";
import { useAuth } from "../hooks/useAuth";
import { extractErrors } from "../services/errors";

const EMPTY = { full_name: "", email: "", password: "", password_confirm: "" };

export default function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({ fields: {}, general: "" });
  const [submitting, setSubmitting] = useState(false);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    if (form.password !== form.password_confirm) {
      setErrors({ fields: { password_confirm: "Passwords do not match." }, general: "" });
      return;
    }
    setSubmitting(true);
    setErrors({ fields: {}, general: "" });
    try {
      await register({ ...form, full_name: form.full_name.trim(), email: form.email.trim() });
      // registered and logged in: GuestRoute now sends the student to the marketplace
    } catch (error) {
      setErrors(extractErrors(error));
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-card card">
      <h1>Create your account</h1>
      <p className="muted">Only students with a college email can join.</p>

      <form onSubmit={handleSubmit} className="form" noValidate>
        {errors.general && (
          <div className="alert alert--error" role="alert">
            {errors.general}
          </div>
        )}
        <FormField
          label="Full name"
          name="full_name"
          autoComplete="name"
          value={form.full_name}
          onChange={update}
          error={errors.fields.full_name}
          required
        />
        <FormField
          label="College email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={update}
          error={errors.fields.email}
          hint="Use the email your college gave you, for example name@college.edu"
          required
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={update}
          error={errors.fields.password}
          hint="At least 8 characters, not too common, not only numbers"
          required
        />
        <FormField
          label="Confirm password"
          name="password_confirm"
          type="password"
          autoComplete="new-password"
          value={form.password_confirm}
          onChange={update}
          error={errors.fields.password_confirm}
          required
        />
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="auth-card__footer muted">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </section>
  );
}