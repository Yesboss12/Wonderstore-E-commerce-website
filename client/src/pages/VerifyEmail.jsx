import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import API, { getMessage } from "../services/api";
import { useToast } from "../context/ToastContext";

export default function VerifyEmail() {
  const { token } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [identifier, setIdentifier] = useState(
    location.state?.identifier || location.state?.email || location.state?.username || ""
  );
  const [status, setStatus] = useState(token ? "loading" : "idle");
  const [message, setMessage] = useState(
    location.state?.message || (token ? "Verifying your email..." : "Enter your email or username and we will resend the verification link.")
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const heading = useMemo(() => {
    if (status === "success") {
      return "Your email is verified.";
    }

    if (status === "error") {
      return "We could not verify that link.";
    }

    return token ? "Verifying your account." : "Verify your WonderStore account.";
  }, [status, token]);

  useEffect(() => {
    if (!token) {
      return;
    }

    const verify = async () => {
      try {
        setStatus("loading");
        const response = await API.get(`/auth/verify-email/${token}`);
        const nextMessage = response?.data?.message || "Email verified successfully. You can now log in.";
        setStatus("success");
        setMessage(nextMessage);
        addToast(nextMessage, "success");
      } catch (error) {
        const nextMessage = getMessage(error) || "Verification failed.";
        setStatus("error");
        setMessage(nextMessage);
        addToast(nextMessage, "error");
      }
    };

    verify();
  }, [addToast, token]);

  const handleResend = async event => {
    event.preventDefault();

    if (!identifier.trim() || isSubmitting) {
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await API.post("/auth/resend-verification", {
        identifier: identifier.trim()
      });
      const nextMessage = response?.data?.message || "Verification email sent.";
      setStatus("idle");
      setMessage(nextMessage);
      addToast(nextMessage, "success");
    } catch (error) {
      const nextMessage = getMessage(error) || "Unable to resend verification email.";
      setStatus("error");
      setMessage(nextMessage);
      addToast(nextMessage, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-shell verification-shell">
      <div className="auth-aside card auth-aside-classic">
        <p className="eyebrow">Email verification</p>
        <h2>Secure your WonderStore account before the first sign in.</h2>
        <p className="hero-summary">
          Verification helps confirm account ownership, improve recovery options, and keep the shopping experience more trustworthy for every customer.
        </p>
        <div className="auth-feature-list">
          <article>
            <strong>Safer access</strong>
            <span>Only confirmed email owners can activate new accounts.</span>
          </article>
          <article>
            <strong>Cleaner recovery</strong>
            <span>Verified email makes password resets and support far more reliable.</span>
          </article>
          <article>
            <strong>Classic trust</strong>
            <span>WonderStore treats account quality with the same care as the storefront itself.</span>
          </article>
        </div>
      </div>
      <section className="form-panel auth-panel verification-panel">
        <div className="section-heading">
          <p className="eyebrow">Verification</p>
          <h2>{heading}</h2>
        </div>
        <p className={`info-banner${status === "error" ? " error-banner" : status === "success" ? " success-banner" : " info-tone-banner"}`}>
          {message}
        </p>

        {status !== "success" ? (
          <form className="verification-form" onSubmit={handleResend}>
            <label>
              Email or username
              <input
                value={identifier}
                onChange={event => setIdentifier(event.target.value)}
                placeholder="Email or username"
              />
            </label>
            <button type="submit" disabled={!identifier.trim() || isSubmitting}>
              <span className="button-content">
                {isSubmitting ? <span className="spinner" aria-hidden="true" /> : null}
                <span>{isSubmitting ? "Sending..." : "Resend verification email"}</span>
              </span>
            </button>
          </form>
        ) : null}

        <div className="verification-actions">
          <button
            type="button"
            className="secondary-link"
            onClick={() => navigate("/login", {
              replace: true,
              state: {
                message: status === "success" ? "Email verified successfully. Please log in." : "Please log in after verifying your email.",
                messageType: status === "success" ? "success" : "info"
              }
            })}
          >
            Go to login
          </button>
          <Link to="/register">Back to register</Link>
        </div>
      </section>
    </section>
  );
}
