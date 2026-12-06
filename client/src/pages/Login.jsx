import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import API, { getMessage, getPayload } from "../services/api";
import { setCredentials } from "../redux/slices/authSlice";
import { useToast } from "../context/ToastContext";

const validateLogin = ({ identifier, password }) => {
  if (!identifier.trim()) {
    return "Enter your email or username.";
  }

  if (!password) {
    return "Enter your password.";
  }

  return "";
};

const getDisplayName = payload => payload?.username || payload?.name || payload?.email || "there";

export default function Login() {
  const dispatch = useDispatch();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const query = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const initialMessage = location.state?.sessionExpired
    ? "Your session expired. Please log in again."
    : query.get("verified") === "1"
      ? "Email verified successfully. Please log in."
      : location.state?.message || "";

  const [message, setMessage] = useState(initialMessage);
  const initialMessageType = location.state?.sessionExpired
    ? "error"
    : query.get("verified") === "1"
      ? "success"
      : location.state?.messageType || "";

  const [messageType, setMessageType] = useState(initialMessageType);
  const [isLoading, setIsLoading] = useState(false);

  const submit = async event => {
    event.preventDefault();

    if (isLoading) {
      return;
    }

    const validationMessage = validateLogin({ identifier, password });

    if (validationMessage) {
      setMessage(validationMessage);
      setMessageType("error");
      addToast(validationMessage, "error");
      return;
    }

    try {
      setIsLoading(true);
      const res = await API.post("/auth/login", {
        identifier: identifier.trim(),
        password
      });
      const payload = getPayload(res);
      const welcomeMessage = `Welcome back, ${getDisplayName(payload)}!`;
      dispatch(setCredentials(payload));
      setMessage(welcomeMessage);
      setMessageType("success");
      addToast(welcomeMessage, "success");
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (error) {
      const requiresVerification = error?.response?.status === 403 && error?.response?.data?.requiresVerification;

      if (requiresVerification) {
        const verificationMessage = getMessage(error) || "Please verify your email before logging in.";
        addToast(verificationMessage, "info");
        navigate("/verify-email", {
          replace: true,
          state: {
            identifier: error?.response?.data?.email || error?.response?.data?.username || identifier.trim(),
            email: error?.response?.data?.email || "",
            username: error?.response?.data?.username || "",
            message: verificationMessage,
            messageType: "info",
            fromLogin: true
          }
        });
        return;
      }

      const nextMessage = getMessage(error) || "Login failed.";
      setMessage(nextMessage);
      setMessageType("error");
      addToast(nextMessage, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="auth-shell">
      <div className="auth-aside card auth-aside-classic">
        <p className="eyebrow">Welcome back</p>
        <h2>Return to WonderStore with confidence.</h2>
        <p className="hero-summary">
          Sign in to continue browsing timeless finds, revisit your orders, and move through checkout with a calm, classic shopping flow.
        </p>
        <div className="auth-feature-list">
          <article>
            <strong>Saved progress</strong>
            <span>Your account keeps checkout and order tracking close at hand.</span>
          </article>
          <article>
            <strong>Trusted access</strong>
            <span>Email verification keeps each WonderStore account more secure and dependable.</span>
          </article>
          <article>
            <strong>Refined support</strong>
            <span>Your order history and support details stay organized in one place.</span>
          </article>
        </div>
      </div>
      <form className="form-panel auth-panel" onSubmit={submit}>
        <div className="section-heading">
          <p className="eyebrow">Sign in</p>
          <h2>Continue shopping.</h2>
        </div>
        <input
          placeholder="Email or username"
          value={identifier}
          onChange={e => setIdentifier(e.target.value)}
        />
        <div className="password-field">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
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
        <div className="inline-link-row auth-inline-links">
          <Link to="/forgot-password">Forgot password?</Link>
          <Link to="/verify-email">Need verification?</Link>
        </div>
        <button type="submit" disabled={isLoading}>
          <span className="button-content">
            {isLoading ? <span className="spinner" aria-hidden="true" /> : null}
            <span>{isLoading ? "Signing in..." : "Login"}</span>
          </span>
        </button>
        {message ? (
          <p className={`info-banner${messageType === "error" ? " error-banner" : messageType === "info" ? " info-tone-banner" : " success-banner"}`}>
            {message}
          </p>
        ) : null}
        <p>
          Need an account? <Link to="/register">Register</Link>
        </p>
      </form>
    </section>
  );
}
