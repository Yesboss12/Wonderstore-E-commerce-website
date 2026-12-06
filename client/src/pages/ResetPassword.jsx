import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import API, { getMessage } from "../services/api";
import { useToast } from "../context/ToastContext";

const validateReset = ({ password, confirmPassword }) => {
  if (!password) {
    return "Enter a new password.";
  }

  if (password.length < 6) {
    return "Password must be at least 6 characters.";
  }

  if (!confirmPassword) {
    return "Confirm your new password.";
  }

  if (password !== confirmPassword) {
    return "Passwords do not match.";
  }

  return "";
};

export default function ResetPassword() {
  const { addToast } = useToast();
  const navigate = useNavigate();
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const submit = async event => {
    event.preventDefault();

    if (isLoading) {
      return;
    }

    if (!token) {
      setMessage("Reset link is missing or invalid.");
      setMessageType("error");
      addToast("Reset link is missing or invalid.", "error");
      return;
    }

    const validationMessage = validateReset({ password, confirmPassword });

    if (validationMessage) {
      setMessage(validationMessage);
      setMessageType("error");
      addToast(validationMessage, "error");
      return;
    }

    try {
      setIsLoading(true);
      await API.post(`/auth/reset-password/${token}`, { password });
      setMessage("Password reset successful. Redirecting to login...");
      setMessageType("success");
      addToast("Password reset successful. Redirecting to login...", "success");
      setTimeout(() => navigate("/login", { replace: true }), 1200);
    } catch (error) {
      const nextMessage = getMessage(error) || "Unable to reset password.";
      setMessage(nextMessage);
      setMessageType("error");
      addToast(nextMessage, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="auth-shell">
      <div className="auth-aside card auth-aside-alt">
        <p className="eyebrow">Choose a new password</p>
        <h2>Secure your WonderStore access again.</h2>
        <p className="hero-summary">
          Create a fresh password and return to your account with a smoother, safer sign-in experience.
        </p>
        <div className="auth-feature-list">
          <article>
            <strong>Fresh credentials</strong>
            <span>Set a new password that keeps your WonderStore account protected.</span>
          </article>
          <article>
            <strong>Quick return</strong>
            <span>Once saved, you will head straight back to login.</span>
          </article>
        </div>
      </div>
      <form className="form-panel auth-panel" onSubmit={submit}>
        <div className="section-heading">
          <p className="eyebrow">Reset password</p>
          <h2>Finish resetting your account.</h2>
        </div>
        <div className="password-field">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="New password"
            value={password}
            onChange={e => setPassword(e.target.value)}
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
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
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
            <span>{isLoading ? "Updating password..." : "Reset Password"}</span>
          </span>
        </button>
        {message ? (
          <p className={`info-banner${messageType === "error" ? " error-banner" : " success-banner"}`}>
            {message}
          </p>
        ) : null}
        <p>
          Return to <Link to="/login">login</Link>
        </p>
      </form>
    </section>
  );
}
