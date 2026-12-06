import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import API, { getMessage } from "../services/api";
import { useToast } from "../context/ToastContext";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateRegistration = form => {
  if (!form.name.trim()) {
    return "Enter your full name.";
  }

  if (!form.username.trim()) {
    return "Choose a username.";
  }

  if (form.username.trim().length < 3) {
    return "Username must be at least 3 characters.";
  }

  if (!form.email.trim()) {
    return "Enter your email address.";
  }

  if (!emailPattern.test(form.email.trim())) {
    return "Enter a valid email address.";
  }

  if (!form.password) {
    return "Create a password.";
  }

  if (form.password.length < 6) {
    return "Password must be at least 6 characters.";
  }

  if (!form.confirmPassword) {
    return "Confirm your password.";
  }

  if (form.password !== form.confirmPassword) {
    return "Passwords do not match.";
  }

  return "";
};

export default function Register() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = event => {
    const { name, value } = event.target;
    setForm(current => ({
      ...current,
      [name]: value
    }));
  };

  const submit = async event => {
    event.preventDefault();

    if (isLoading) {
      return;
    }

    const validationMessage = validateRegistration(form);

    if (validationMessage) {
      setMessage(validationMessage);
      setMessageType("error");
      addToast(validationMessage, "error");
      return;
    }

    try {
      setIsLoading(true);
      const normalizedEmail = form.email.trim().toLowerCase();
      const normalizedUsername = form.username.trim().toLowerCase();

      await API.post("/auth/register", {
        name: form.name.trim(),
        username: normalizedUsername,
        email: normalizedEmail,
        password: form.password
      });

      const welcomeMessage = `Welcome, ${normalizedUsername}! Check ${normalizedEmail} to verify your WonderStore account before logging in.`;
      setMessage(welcomeMessage);
      setMessageType("success");
      addToast(welcomeMessage, "success");
      setForm({ name: "", username: "", email: "", password: "", confirmPassword: "" });

      navigate("/verify-email", {
        replace: true,
        state: {
          identifier: normalizedEmail,
          email: normalizedEmail,
          username: normalizedUsername,
          justRegistered: true,
          message: welcomeMessage,
          messageType: "success"
        }
      });
    } catch (error) {
      const nextMessage = getMessage(error) || "Registration failed.";
      setMessage(nextMessage);
      setMessageType("error");
      addToast(nextMessage, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="auth-shell">
      <div className="auth-aside card auth-aside-warm">
        <p className="eyebrow">New here</p>
        <h2>Create a WonderStore account with confidence.</h2>
        <p className="hero-summary">
          Join for smoother checkout, order visibility, and a shopping experience shaped with a more classic sense of ease and trust.
        </p>
        <div className="auth-feature-list">
          <article>
            <strong>Protected accounts</strong>
            <span>Email verification confirms ownership before the first login.</span>
          </article>
          <article>
            <strong>Order visibility</strong>
            <span>Track every purchase from payment to delivery.</span>
          </article>
          <article>
            <strong>Classic shopping flow</strong>
            <span>WonderStore keeps the journey from browse to buy simple and elegant.</span>
          </article>
        </div>
      </div>
      <form className="form-panel auth-panel" onSubmit={submit}>
        <div className="section-heading">
          <p className="eyebrow">Create account</p>
          <h2>Start your WonderStore profile.</h2>
        </div>
        <input
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
        />
        <input
          name="username"
          placeholder="Username"
          value={form.username}
          onChange={handleChange}
        />
        <input
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
        />
        <div className="password-field">
          <input
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(current => !current)}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        <div className="password-field">
          <input
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm password"
            value={form.confirmPassword}
            onChange={handleChange}
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowConfirmPassword(current => !current)}
          >
            {showConfirmPassword ? "Hide" : "Show"}
          </button>
        </div>
        <button type="submit" disabled={isLoading}>
          <span className="button-content">
            {isLoading ? <span className="spinner" aria-hidden="true" /> : null}
            <span>{isLoading ? "Creating account..." : "Create Account"}</span>
          </span>
        </button>
        {message ? (
          <p className={`info-banner${messageType === "error" ? " error-banner" : " success-banner"}`}>
            {message}
          </p>
        ) : null}
        <p>
          Already registered? <Link to="/login">Login</Link>
        </p>
      </form>
    </section>
  );
}
