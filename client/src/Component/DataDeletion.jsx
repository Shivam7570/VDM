import { useEffect, useState } from "react";
import "./DataDeletion.css";

const DataDeletion = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    platform: "Facebook",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Data Deletion Instructions | VDIGIMARKS";
    window.scrollTo(0, 0);
    return () => {
      document.title = prevTitle;
    };
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const subject = encodeURIComponent(
      "Data Deletion Request - VDIGIMARKS"
    );

    const body = encodeURIComponent(
      `Data Deletion Request

Name: ${form.name}
Email: ${form.email}
Platform: ${form.platform}

Additional Details:
${form.message}

I request VDIGIMARKS to review and process my personal data deletion request.`
    );

    window.location.href =
      `mailto:info@vdigimarks.in?subject=${subject}&body=${body}`;

    setSubmitted(true);
  };

  return (
    <div className="dd-page">

      {/* HEADER */}
      
      {/* HERO SECTION */}
      <section className="dd-hero">
        <div className="dd-breadcrumb">
          <a href="/">Home</a> / Data Deletion
        </div>

        <div className="dd-hero-content">
          <div className="dd-hero-text">
            <span className="dd-small-tag">
              PRIVACY &amp; DATA PROTECTION
            </span>

            <h1>Data Deletion Instructions</h1>

            <p>
              At VDIGIMARKS, we respect your privacy and
              are committed to protecting your personal
              information. You can request the deletion
              of personal data associated with our
              services and connected applications.
            </p>

            <a href="#deletion-form" className="dd-primary-btn">
              Request Data Deletion →
            </a>
          </div>

          <div className="dd-hero-icon">
            <div className="dd-shield">🔒</div>
            <div className="dd-trash">🗑️</div>
          </div>
        </div>
      </section>

      {/* PROCESS SECTION */}
      <section className="dd-section">
        <div className="dd-section-icon">📋</div>

        <div className="dd-section-content">
          <h2>How to Request Data Deletion</h2>

          <div className="dd-steps">
            <div className="dd-step">
              <span>1</span>
              <p>Submit a request</p>
            </div>

            <b>→</b>

            <div className="dd-step">
              <span>2</span>
              <p>Verify your identity</p>
            </div>

            <b>→</b>

            <div className="dd-step">
              <span>3</span>
              <p>Review and confirmation</p>
            </div>
          </div>

          <p className="dd-note">
            Our team will review your request, verify
            your identity where necessary, and contact
            you regarding the outcome.
          </p>
        </div>
      </section>

      {/* INFORMATION SECTION */}
      <section className="dd-section">
        <div className="dd-section-icon">☷</div>

        <div className="dd-section-content">
          <h2>Information to Include</h2>

          <ul className="dd-list">
            <li>Your full name</li>
            <li>Your registered email address</li>
            <li>
              Name of the connected application or service
            </li>
            <li>
              Details of the data you want deleted
            </li>
          </ul>
        </div>
      </section>

      {/* FACEBOOK DATA SECTION */}
      <section className="dd-info">
        <h2>Facebook &amp; Instagram Data Deletion</h2>

        <p>
          If you have connected your Facebook or Instagram
          account with a VDIGIMARKS application or service,
          you can request deletion of the personal data
          associated with that connection.
        </p>

        <h3>You can also remove application access:</h3>

        <ol>
          <li>Open your Facebook account.</li>
          <li>Go to Settings &amp; Privacy.</li>
          <li>Open Settings and find Apps and Websites.</li>
          <li>Select the connected application.</li>
          <li>Choose Remove to revoke its access.</li>
        </ol>

        <p>
          Removing application access does not automatically
          submit a deletion request to VDIGIMARKS.
          Please submit the form below or email us separately.
        </p>

        <a
          href="https://www.facebook.com/settings/?tab=applications"
          target="_blank"
          rel="noopener noreferrer"
          className="dd-text-link"
        >
          Manage Facebook App Access →
        </a>
      </section>

      {/* DELETION FORM */}
      <section className="dd-form-section" id="deletion-form">
        <div className="dd-form-heading">
          <span>DATA PRIVACY REQUEST</span>
          <h2>Request Your Data Deletion</h2>
          <p>
            Complete the form below to request the deletion
            of your personal information.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="dd-form">

          <label>Full Name *</label>
          <input
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <label>Email Address *</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your registered email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label>Connected Platform *</label>
          <select
            name="platform"
            value={form.platform}
            onChange={handleChange}
          >
            <option>Facebook</option>
            <option>Instagram</option>
            <option>Other</option>
          </select>

          <label>Additional Information</label>
          <textarea
            name="message"
            placeholder="Describe your deletion request..."
            rows="5"
            value={form.message}
            onChange={handleChange}
          />

          <button type="submit" className="dd-submit">
            Submit Deletion Request →
          </button>

          {submitted && (
            <p className="dd-success">
              Your email application should open with your
              deletion request. Please send the email to
              complete your submission.
            </p>
          )}
        </form>
      </section>

      {/* SUPPORT SECTION */}
      <section className="dd-support">
        <div>
          <span className="dd-support-icon">🎧</span>
        </div>

        <div className="dd-support-text">
          <h2>Need Help?</h2>
          <p>
            For questions about your personal data or
            deletion requests, contact our team.
          </p>
          <a href="mailto:info@vdigimarks.in">
            ✉ info@vdigimarks.in
          </a>
        </div>

        <a
          href="mailto:info@vdigimarks.in?subject=Data%20Deletion%20Request"
          className="dd-support-btn"
        >
          Contact Privacy Team →
        </a>
      </section>

      {/* FOOTER */}
     

    </div>
  );
};

export default DataDeletion;
