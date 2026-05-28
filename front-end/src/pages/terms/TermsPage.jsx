import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import BackgroundOrbs from "../../components/shared/effects/BackgroundOrbs";

const sectionsData = [
  {
    id: 1,
    title: "1. Introduction",
    content: (
      <>
        <p>Welcome to GlassDash. By accessing or using our dashboard and services, you agree to be bound by these Terms and Conditions. If you do not agree, please do not use our services.</p>
        <p>We reserve the right to update these terms at any time. Continued use after changes constitutes acceptance of the new terms.</p>
      </>
    ),
  },
  {
    id: 2,
    title: "2. Definitions",
    content: (
      <ul>
        <li><strong>"Service"</strong> refers to the GlassDash admin panel and all associated features.</li>
        <li><strong>"User"</strong> refers to any individual or entity using the Service.</li>
        <li><strong>"Content"</strong> means any data, text, graphics, or other material uploaded or displayed.</li>
      </ul>
    ),
  },
  {
    id: 3,
    title: "3. User Accounts",
    content: (
      <p>You are responsible for safeguarding your account credentials. You must notify us immediately of any unauthorized access. GlassDash cannot and will not be liable for any loss or damage arising from your failure to comply.</p>
    ),
  },
  {
    id: 4,
    title: "4. Acceptable Use",
    content: (
      <>
        <p>You agree not to misuse the Service. Prohibited activities include:</p>
        <ul>
          <li>Attempting to interfere with, compromise the system integrity or security.</li>
          <li>Transmitting any viruses, malware, or harmful code.</li>
          <li>Using the Service for any unlawful purpose or in violation of any regulations.</li>
        </ul>
      </>
    ),
  },
  {
    id: 5,
    title: "5. Privacy Policy",
    content: (
      <p>Your use of the Service is also governed by our Privacy Policy, which explains how we collect, use, and protect your personal information. Please review it carefully.</p>
    ),
  },
  {
    id: 6,
    title: "6. Intellectual Property",
    content: (
      <p>The GlassDash name, logo, and all related graphics are trademarks of our company. All code, design, and content are protected by copyright and other intellectual property laws.</p>
    ),
  },
  {
    id: 7,
    title: "7. Termination",
    content: (
      <p>We may suspend or terminate your access to the Service at our sole discretion, without prior notice, for conduct that we believe violates these Terms or is harmful to other users, us, or third parties.</p>
    ),
  },
  {
    id: 8,
    title: "8. Disclaimer of Warranties",
    content: (
      <p>The Service is provided on an "AS IS" and "AS AVAILABLE" basis. GlassDash disclaims all warranties, express or implied, including merchantability, fitness for a particular purpose, and non-infringement.</p>
    ),
  },
  {
    id: 9,
    title: "9. Limitation of Liability",
    content: (
      <p>In no event shall GlassDash be liable for any indirect, incidental, special, consequential, or punitive damages, including but not limited to loss of profits, data, or use, arising out of or related to the Service.</p>
    ),
  },
  {
    id: 10,
    title: "10. Contact Information",
    content: (
      <>
        <p>If you have any questions about these Terms, please contact us at:</p>
        <ul>
          <li>Email: legal@glassdash.com</li>
          <li>Address: 123 Dashboard Blvd, San Francisco, CA 94107</li>
        </ul>
      </>
    ),
  },
];

export default function TermsPage() {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");

  // Sync theme with the HTML attribute and localStorage (same logic as ThemeToggle)
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  // Scroll reveal animation (mirrors prototype's terms.js)
  const sectionRefs = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -50px 0px" }
    );

    const currentRefs = sectionRefs.current;
    currentRefs.forEach((section) => {
      if (section) {
        // Make visible immediately if already in viewport on load
        const rect = section.getBoundingClientRect();
        if (rect.top < window.innerHeight - 100) {
          section.classList.add("visible");
        } else {
          observer.observe(section);
        }
      }
    });

    return () => {
      currentRefs.forEach((section) => {
        if (section) observer.unobserve(section);
      });
    };
  }, []);

  return (
    <>
      <BackgroundOrbs />

      {/* Minimal Header – exactly as prototype */}
      <header className="terms-header">
        <div className="container">
          <div className="header-left">
            <Link to="/" className="logo-link">
              <div className="logo">
                <div className="logo-icon">G</div>
                <span className="logo-text">GlassDash</span>
              </div>
            </Link>
          </div>
          <div className="header-right">
            <button className="action-btn" onClick={toggleTheme} aria-label="Toggle theme">
              <i className={`fa-solid ${theme === "dark" ? "fa-sun" : "fa-moon"}`}></i>
            </button>
            <Link to="/login" className="btn-glass btn-sm">
              <i className="fa-solid fa-right-to-bracket"></i> Login
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="terms-main">
        <div className="container">
          <div className="glass-card terms-card">
            <div className="terms-page-header">
              <h1 className="terms-title">Terms &amp; Conditions</h1>
              <p className="terms-updated">Last updated: May 16, 2026</p>
            </div>

            {sectionsData.map((section, index) => (
              <section
                key={section.id}
                className="terms-section animate-on-scroll"
                ref={(el) => (sectionRefs.current[index] = el)}
              >
                <h2>{section.title}</h2>
                {section.content}
              </section>
            ))}

            <div className="terms-actions">
              <Link to="/register" className="btn-glass btn-primary">
                I Agree, Register
              </Link>
              <Link to="/login" className="btn-glass">
                Decline
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="terms-footer">
        <div className="container">
          <p>&copy; 2026 Your Company. Designed by <a href="https://github.com/Shahrokh1383">Shahrokh1383</a></p>
        </div>
      </footer>
    </>
  );
}