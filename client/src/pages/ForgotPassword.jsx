import { useState } from "react";
import { Link } from "react-router-dom";
import API, { getMessage, getPayload } from "../services/api";
import { useToast } from "../context/ToastContext";

export default function ForgotPassword() {
  const { addToast } = useToast();
  const [identifier, setIdentifier] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const submit = async event => {
    event.preventDefault();

    if (isLoading) {
      return;
    }

    if (!identifier.trim()) {
      setMessage("Enter your email or username.");
      setMessageType("error");
      addToast("Enter your email or username.", "error");
      return;
    }

    try {
      setIsLoading(true);
      const response = await API.post("/auth/forgot-password", {
        identifier: identifier.trim()
      });
      const payload = getPayload(response);
      setMessage(payload.message || "If that account exists, a reset link has been prepared.");
      setMessageType("success");
      addToast(payload.message || "If that account exists, a reset link has been prepared.", "success");
    } catch (error) {
      const nextMessage = getMessage(error) || "Unable to start password reset.";
      setMessage(nextMessage);
      setMessageType("error");
      addToast(nextMessage, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="auth-shell">
      <div className="auth-aside card">
        <p className="eyebrow">Reset access</p>
        <h2>Restore your WonderStore account calmly.</h2>
        <p className="hero-summary">
          Enter your email or username and we will prepare the secure reset path so you can get back to shopping quickly.
        </p>
        <div className="auth-feature-list">
          <article>
            <strong>Fast recovery</strong>
            <span>A reset link is prepared securely for the matching account.</span>
          </article>
          <article>
            <strong>Protected flow</strong>
            <span>Reset steps stay aligned with your WonderStore account details.</span>
          </article>
        </div>
      </div>
      <form className="form-panel auth-panel" onSubmit={submit}>
        <div className="section-heading">
          <p className="eyebrow">Forgot password</p>
          <h2>Prepare a password reset link.</h2>
        </div>
        <input
          placeholder="Email or username"
          value={identifier}
          onChange={e => setIdentifier(e.target.value)}
        />
        <button type="submit" disabled={isLoading}>
          <span className="button-content">
            {isLoading ? <span className="spinner" aria-hidden="true" /> : null}
            <span>{isLoading ? "Preparing link..." : "Send Reset Link"}</span>
          </span>
        </button>
        {message ? (
          <p className={`info-banner${messageType === "error" ? " error-banner" : " success-banner"}`}>
            {message}
          </p>
        ) : null}
        <p>
          Remembered it? <Link to="/login">Back to login</Link>
        </p>
      </form>
    </section>
  );
}
