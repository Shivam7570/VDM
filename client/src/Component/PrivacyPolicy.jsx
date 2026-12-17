import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function PrivacyPolicy() {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Privacy Policy | Vdigimarks';
    window.scrollTo(0, 0);
    return () => {
      document.title = prevTitle;
    };
  }, []);

  return (
    <div className="privacy-policy-page">
      <style>{`
        .privacy-policy-page {
          --navy: #0b1d33;
          --blue: #0a4a7a;
          --orange: #e8552d;
          --gold: #f2c14e;
          --ink: #1f2937;
          --muted: #5b6472;
          --line: #e5e7eb;
          --bg: #f5f7fa;
          margin: 0;
          font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          line-height: 1.65;
          color: var(--ink);
          background: var(--bg);
        }
        .privacy-policy-page * {
          box-sizing: border-box;
        }
        .privacy-policy-page a {
          color: var(--blue);
          text-decoration: underline;
        }
        .privacy-policy-page .pp-header {
          background: linear-gradient(135deg, var(--navy), var(--blue));
          color: #fff;
          padding: 72px 20px 48px;
        }
        .privacy-policy-page .wrap {
          max-width: 1040px;
          margin: 0 auto;
        }
        .privacy-policy-page .brand {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }
        .privacy-policy-page .brand a {
          color: #fff;
          text-decoration: none;
        }
        .privacy-policy-page .logo {
          font-weight: 800;
          letter-spacing: 2px;
          color: var(--gold) !important;
        }
        .privacy-policy-page h1 {
          font-size: clamp(2rem, 5vw, 2.8rem);
          font-weight: 700;
          margin: 32px 0 8px;
          line-height: 1.15;
          color: #fff;
        }
        .privacy-policy-page .pp-header p {
          margin: 0;
          max-width: 640px;
          color: #d7e3f0;
        }
        .privacy-policy-page .date {
          margin-top: 14px !important;
          font-size: 0.9rem;
        }
        .privacy-policy-page .summary {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 14px;
          margin-top: -26px;
          padding: 0 20px;
        }
        .privacy-policy-page .card {
          background: #fff;
          border: 1px solid var(--line);
          border-top: 4px solid var(--orange);
          border-radius: 12px;
          padding: 16px 18px;
        }
        .privacy-policy-page .card strong {
          display: block;
          margin-bottom: 4px;
          color: var(--ink);
        }
        .privacy-policy-page .card span {
          color: var(--muted);
          font-size: 0.93rem;
        }
        .privacy-policy-page .layout {
          display: grid;
          grid-template-columns: 240px minmax(0, 1fr);
          gap: 24px;
          padding: 28px 20px 40px;
        }
        .privacy-policy-page .pp-nav {
          position: sticky;
          top: 84px;
          align-self: start;
          font-size: 0.92rem;
        }
        .privacy-policy-page .pp-nav ol {
          margin: 0;
          padding-left: 20px;
          list-style-type: decimal;
        }
        .privacy-policy-page .pp-nav li {
          margin: 6px 0;
        }
        .privacy-policy-page .pp-nav a {
          text-decoration: none;
          color: var(--muted);
        }
        .privacy-policy-page .pp-nav a:hover {
          color: var(--orange);
        }
        .privacy-policy-page .pp-main {
          background: #fff;
          border: 1px solid var(--line);
          border-radius: 14px;
          padding: 12px 32px 28px;
          overflow-wrap: anywhere;
        }
        .privacy-policy-page .pp-main h2 {
          font-size: 1.25rem;
          font-weight: 700;
          margin: 28px 0 8px;
          color: var(--navy);
          scroll-margin-top: 84px;
        }
        .privacy-policy-page .pp-main p {
          margin: 0 0 12px;
        }
        .privacy-policy-page .pp-main ul {
          margin: 0 0 14px;
          padding-left: 22px;
          list-style-type: disc;
        }
        .privacy-policy-page .pp-main li {
          margin: 5px 0;
        }
        .privacy-policy-page .contact {
          background: var(--bg);
          border-radius: 10px;
          padding: 14px 18px;
        }
        .privacy-policy-page .pp-footer {
          text-align: center;
          color: var(--muted);
          font-size: 0.88rem;
          padding: 0 20px 32px;
        }
        @media (max-width: 760px) {
          .privacy-policy-page .layout {
            grid-template-columns: 1fr;
          }
          .privacy-policy-page .pp-nav {
            position: static;
          }
          .privacy-policy-page .pp-main {
            padding: 8px 18px 20px;
          }
        }
        @media print {
          .privacy-policy-page .pp-nav,
          .privacy-policy-page .summary {
            display: none;
          }
          .privacy-policy-page .layout {
            display: block;
          }
          .privacy-policy-page .pp-header {
            background: none;
            color: #000;
          }
          .privacy-policy-page .pp-header p,
          .privacy-policy-page .logo,
          .privacy-policy-page .brand a {
            color: #000 !important;
          }
        }
      `}</style>

      <header className="pp-header">
        <div className="wrap">
          <div className="brand">
            <Link className="logo" to="/">
              VDIGIMARKS
            </Link>
            <Link to="/">Back to website</Link>
          </div>
          <h1>Privacy Policy</h1>
          <p>
            This page explains what personal data we collect, why we collect
            it, who sees it and how you can control it.
          </p>
          <p className="date">Effective date: 16 December 2026</p>
        </div>
      </header>

      <div className="wrap summary">
        <div className="card">
          <strong>We do not sell your data</strong>
          <span>
            We share it only to handle your enquiry and run our services.
          </span>
        </div>
        <div className="card">
          <strong>You can stop messages</strong>
          <span>Reply STOP to our WhatsApp assistant at any time.</span>
        </div>
        <div className="card">
          <strong>You can ask for deletion</strong>
          <span>Email info@vdigimarks.in and we will act on your request.</span>
        </div>
      </div>

      <div className="wrap layout">
        <nav className="pp-nav" aria-label="Contents">
          <ol>
            <li>
              <a href="#who">Who we are</a>
            </li>
            <li>
              <a href="#collect">What we collect</a>
            </li>
            <li>
              <a href="#use">How we use it</a>
            </li>
            <li>
              <a href="#whatsapp">WhatsApp and AI assistant</a>
            </li>
            <li>
              <a href="#share">Who we share it with</a>
            </li>
            <li>
              <a href="#cookies">Cookies and ads</a>
            </li>
            <li>
              <a href="#keep">Retention and security</a>
            </li>
            <li>
              <a href="#rights">Your rights</a>
            </li>
            <li>
              <a href="#data-deletion">Delete your data</a>
            </li>
            <li>
              <a href="#children">Children</a>
            </li>
            <li>
              <a href="#contact">Changes and contact</a>
            </li>
          </ol>
        </nav>

        <main className="pp-main">
          <h2 id="who">1. Who we are</h2>
          <p>
            Vdigimarks (&quot;we&quot;, &quot;us&quot;) is a performance
            marketing agency in Noida, India, working in real estate and
            marketplace marketing. This policy covers our website, enquiry
            forms, advertising campaigns and WhatsApp chat, including chat
            services connected to VD Portal.
          </p>

          <h2 id="collect">2. What we collect</h2>
          <ul>
            <li>
              <strong>Contact details:</strong> name, phone number, email
              address and WhatsApp profile name.
            </li>
            <li>
              <strong>Enquiry details:</strong> your messages and requirements,
              such as property type, preferred area, budget, timeline and site
              visit time, or your business&apos;s marketing needs.
            </li>
            <li>
              <strong>Lead forms:</strong> details you submit through our
              website or through advertisements on platforms such as Meta and
              Google.
            </li>
            <li>
              <strong>Technical data:</strong> IP address, browser, device type
              and pages visited.
            </li>
          </ul>
          <p>
            Please do not send identity documents, bank or card details,
            passwords or one-time codes in chat.
          </p>

          <h2 id="use">3. How we use it</h2>
          <ul>
            <li>
              To answer your enquiry and suggest suitable properties or
              services.
            </li>
            <li>To arrange calls, meetings and site visits.</li>
            <li>
              To send updates or offers where you have agreed to receive them.
            </li>
            <li>
              To measure and improve our website, campaigns and service.
            </li>
            <li>To prevent misuse and meet legal duties.</li>
          </ul>
          <p>
            We use your data with your consent, or where the law allows it. You
            can withdraw consent at any time.
          </p>

          <h2 id="whatsapp">4. WhatsApp and AI assistant</h2>
          <p>
            When you message us on WhatsApp, a virtual assistant may reply. An
            AI service may read your message to prepare an answer. Automated
            answers can be wrong, so please confirm prices, availability and
            terms with our team. You can ask for a person at any time.
          </p>
          <p>
            WhatsApp is run by Meta, and Meta&apos;s own privacy policy also
            applies to your use of it.
          </p>

          <h2 id="share">5. Who we share it with</h2>
          <ul>
            <li>
              <strong>Our client for your enquiry,</strong> such as a real
              estate developer or seller, so they can respond to you.
            </li>
            <li>
              <strong>Our team</strong> who handle enquiries and campaigns.
            </li>
            <li>
              <strong>Service providers</strong> for messaging, hosting,
              automation, analytics and AI, working on our behalf.
            </li>
            <li>
              <strong>Authorities,</strong> when the law requires it.
            </li>
          </ul>
          <p>Some providers may process data outside India.</p>

          <h2 id="cookies">6. Cookies and ads</h2>
          <p>
            Our website and advertising tools may use cookies or similar
            technology to keep the site working, understand traffic and measure
            ads. You can block or delete cookies in your browser settings. Some
            features may then not work.
          </p>

          <h2 id="keep">7. Retention and security</h2>
          <p>
            We keep enquiry data for up to 12 months after our last contact
            with you, unless the law requires us to keep it longer. We then
            delete it or remove the details that identify you.
          </p>
          <p>
            We take reasonable steps to protect your data, such as limiting who
            can access it. No online system is completely secure.
          </p>

          <h2 id="rights">8. Your rights</h2>
          <p>
            Subject to applicable law, including India&apos;s Digital Personal
            Data Protection Act, 2023, you may:
          </p>
          <ul>
            <li>ask what data we hold about you and how we use it;</li>
            <li>ask us to correct, complete, update or erase it;</li>
            <li>withdraw your consent;</li>
            <li>
              name a person to act for you if you die or cannot act;
            </li>
            <li>
              raise a complaint with us, and then with the Data Protection Board
              of India as the law provides.
            </li>
          </ul>

          <h2 id="data-deletion">9. Delete your data</h2>
          <p>
            Email{' '}
            <a href="mailto:info@vdigimarks.in?subject=Data%20deletion%20request">
              info@vdigimarks.in
            </a>{' '}
            with the subject &quot;Data deletion request&quot; and the phone
            number or email address you used. We may ask you to confirm your
            identity. We will delete the data unless the law requires us to keep
            it.
          </p>
          <p>
            To stop WhatsApp replies from our assistant, send{' '}
            <strong>STOP</strong>. Send <strong>START</strong> to chat again.
            Stopping messages does not by itself delete your data.
          </p>

          <h2 id="children">10. Children</h2>
          <p>
            Our services are meant for people aged 18 or above. We do not
            knowingly collect data from children.
          </p>

          <h2 id="contact">11. Changes and contact</h2>
          <p>
            We may update this policy. The new version will appear on this page
            with a new effective date.
          </p>
          <div className="contact">
            <strong>Vdigimarks, privacy and grievance contact</strong>
            <br />
            C-70, Sector 63, Noida, Uttar Pradesh 201301, India
            <br />
            Email: <a href="mailto:info@vdigimarks.in">info@vdigimarks.in</a>
            <br />
            Phone: <a href="tel:+917651909139">+91 76519 09139</a>
          </div>
        </main>
      </div>

      <footer className="pp-footer">
        &copy; 2026 Vdigimarks. All rights reserved.
      </footer>
    </div>
  );
}
