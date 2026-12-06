import { useMemo, useState } from "react";
import { useToast } from "../context/ToastContext";

const initialForm = {
  name: "",
  email: "",
  topic: "Support request",
  message: ""
};

export default function Contact() {
  const { addToast } = useToast();
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");

  const validationMessage = useMemo(() => {
    if (!form.name.trim()) {
      return "Enter your name.";
    }

    if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) {
      return "Enter a valid email address.";
    }

    if (!form.message.trim()) {
      return "Tell us how we can help.";
    }

    return "";
  }, [form.email, form.message, form.name]);

  const handleChange = event => {
    const { name, value } = event.target;
    setForm(current => ({
      ...current,
      [name]: value
    }));
  };

  const handleSubmit = event => {
    event.preventDefault();

    if (validationMessage) {
      setMessage(validationMessage);
      addToast(validationMessage, "error");
      return;
    }

    setMessage("Thanks for reaching out. Our team will reply as soon as possible.");
    addToast("Your message has been prepared successfully.", "success");
    setForm(initialForm);
  };

  return (
    <section className="contact-page-shell">
      <div className="card contact-page-card">
        <div className="section-heading">
          <p className="eyebrow">Contact</p>
          <h2>Talk to the WonderStore team.</h2>
          <p>Share a question, support issue, or partnership idea and we will point you to the right person quickly.</p>
        </div>
        <form className="contact-form-grid" onSubmit={handleSubmit}>
          <label>
            Name
            <input name="name" value={form.name} onChange={handleChange} />
          </label>
          <label>
            Email
            <input name="email" type="email" value={form.email} onChange={handleChange} />
          </label>
          <label>
            Topic
            <select name="topic" value={form.topic} onChange={handleChange}>
              <option>Support request</option>
              <option>Order help</option>
              <option>Partnership</option>
              <option>General question</option>
            </select>
          </label>
          <label className="contact-field-span">
            Message
            <textarea name="message" rows="6" value={form.message} onChange={handleChange} />
          </label>
          <button type="submit">Send message</button>
        </form>
        {message ? <p className={`info-banner${message.startsWith("Thanks") ? " success-banner" : " error-banner"}`}>{message}</p> : null}
      </div>
      <aside className="card contact-page-card">
        <div className="section-heading">
          <p className="eyebrow">Reach us</p>
          <h2>Other ways to connect.</h2>
        </div>
        <div className="info-page-sections">
          <article className="info-page-section">
            <h3>Email</h3>
            <p>support@wonderstore.local</p>
          </article>
          <article className="info-page-section">
            <h3>Phone</h3>
            <p>+234 800 123 4567</p>
          </article>
          <article className="info-page-section">
            <h3>Hours</h3>
            <p>Monday to Friday, 9:00 AM to 5:00 PM WAT</p>
          </article>
        </div>
      </aside>
    </section>
  );
}

