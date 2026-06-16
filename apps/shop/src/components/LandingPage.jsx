import React, { useState } from "react";
import "./LandingPage.css";

const LandingPage = ({ onSignIn }) => {
  const [activeSection, setActiveSection] = useState("About Waters");

  const sectionContent = {
    "About Waters": `Waters Corporation is a global pioneer in analytical instruments,
laboratory technologies, and scientific software. With more than
60 years of innovation, Waters empowers researchers across pharmaceuticals,
food & environmental safety, clinical diagnostics, materials science,
and chemical analysis. The company’s solutions accelerate scientific
discovery, improve laboratory workflows, and support global advancements
in health and environmental sustainability.`,

    Products: `Explore Waters’ extensive portfolio of cutting-edge instruments and technologies,
including UPLC and HPLC systems, high-resolution and tandem mass spectrometers,
chromatography columns, certified reference materials, chemistry consumables,
and advanced informatics platforms like Empower, NuGenesis, and cloud-based
data management tools. Each product is engineered for precision, reliability,
and seamless laboratory integration.`,

    Applications: `Waters technologies support a broad range of scientific and industrial applications:
pharmaceutical development and quality control, clinical research and biomarker discovery,
food and beverage safety testing, environmental monitoring, metabolomics, proteomics,
and advanced materials characterization. These solutions help organizations achieve
compliance, safety, accuracy, and scientific innovation.`,

    Support: `Access a wide range of technical support resources including product documentation,
setup guides, troubleshooting workflows, software updates, firmware releases,
and direct assistance from Waters technical support specialists and field service engineers.
Waters ensures laboratory productivity through reliable, expert-driven support.`,

    Services: `Waters provides comprehensive service offerings such as instrument installation,
repair, and preventive maintenance, compliance/qualification services (IQ/OQ/PQ),
workflow optimization consultations, and performance validation programs.
These services help maintain instrument accuracy, extend lifespan, and ensure
regulatory compliance in demanding laboratory environments.`,

    Education: `Learn through Waters’ extensive training programs, including hands-on workshops,
certification courses, instructor-led sessions, and self-paced e-learning modules.
Training covers chromatography, mass spectrometry, data management, and instrument operation,
supporting skill development for scientists at every level.`,

    Events: `Join Waters-hosted webinars, global conferences, scientific symposiums,
technical workshops, and industry exhibitions. These events offer opportunities
to explore new technologies, learn from industry experts, and connect with
the global scientific community.`,

    Shop: `Purchase Waters columns, sample preparation consumables, certified reference materials,
instrument accessories, spare parts, and laboratory essentials online. The shop offers
secure purchasing, compatibility tools, and fast global delivery to support
your laboratory’s daily operations.`,

    Contact: `Connect with Waters for customer support, technical assistance, product inquiries,
or training information. Reach out to the regional Waters offices, sales teams,
and expert specialists for tailored guidance and reliable support.`,
  };

  const sections = Object.keys(sectionContent);

  return (
    <div className="landing-page">
      {/* Decorative background blobs */}
      <div className="bg-blob bg-blob-1" />
      <div className="bg-blob bg-blob-2" />
      <div className="bg-blob bg-blob-3" />

      {/* NAVIGATION BAR */}
      <nav className="landing-nav glass">
        <div className="landing-left">
          <div className="landing-logo" aria-label="Waters">
  <span className="logo-dot" />
  <span className="logo-word">Waters</span>
  <sup className="logo-trademark" aria-hidden="true">™</sup>
</div>

          <ul className="landing-menu">
            {sections.map((section) => (
              <li key={section}>
                <button
                  className={`menu-pill ${activeSection === section ? "active" : ""}`}
                  onClick={() => setActiveSection(section)}
                  type="button"
                >
                  {section}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="nav-cta">
          <button className="signin-btn" onClick={onSignIn}>Sign In</button>
        </div>
      </nav>

      {/* HERO */}
      <header className="hero-banner">
        <div className="container hero-content">
          <div className="hero-kicker">Advancing Science</div>
          <h1 className="hero-title">
            Precision Instruments. Reliable Software. Trusted Worldwide.
          </h1>
          <p className="hero-subtitle">
            Empowering labs with chromatography, mass spectrometry, and informatics solutions
            to accelerate discovery and ensure quality, safety, and compliance.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={onSignIn}>Get Started</button>
            <a className="btn btn-ghost" href="#sections">Explore Products</a>
          </div>

          <div className="hero-stats">
            <div className="stat">
              <div className="stat-value">60+</div>
              <div className="stat-label">Years Innovating</div>
            </div>
            <div className="stat">
              <div className="stat-value">100+</div>
              <div className="stat-label">Countries Served</div>
            </div>
            <div className="stat">
              <div className="stat-value">1M+</div>
              <div className="stat-label">Lab Workflows</div>
            </div>
          </div>
        </div>
      </header>

      {/* DYNAMIC SECTION CONTENT */}
      <section id="sections" className="landing-sections">
        <div className="section-item card card-gradient">
          <h2 className="section-title">{activeSection}</h2>
          <p className="section-text">{sectionContent[activeSection]}</p>
          <div className="section-actions">
            <button className="btn btn-outline" onClick={() => setActiveSection("Products")}>
              View Products
            </button>
            <button className="btn btn-outline" onClick={() => setActiveSection("Support")}>
              Get Support
            </button>
          </div>
        </div>
      </section>

      {/* FEATURE HIGHLIGHTS */}
      <section className="landing-info container">
        <div className="info-block card">
          <div className="icon-badge">🌍</div>
          <h2>Global Leadership</h2>
          <p>Over six decades of scientific expertise trusted worldwide.</p>
        </div>
        <div className="info-block card">
          <div className="icon-badge">⚙️</div>
          <h2>Innovation First</h2>
          <p>High-performance technologies advancing scientific precision.</p>
        </div>
        <div className="info-block card">
          <div className="icon-badge">✅</div>
          <h2>Trusted Worldwide</h2>
          <p>Supporting laboratories, researchers, and industries globally.</p>
        </div>
      </section>

      {/* CALL TO ACTION STRIP */}
      <section className="cta-strip">
        <div className="container cta-content">
          <h3>Ready to modernize your lab operations?</h3>
          <p>Sign in to access the Waters AppStore and get started with advanced tools.</p>
          <div className="cta-actions">
            <button className="btn btn-primary" onClick={onSignIn}>Sign In</button>
            <a className="btn btn-ghost" href="#Contact">Contact Sales</a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="footer-container">
          <p className="footer-copy">© 2025 Waters Corporation. All rights reserved.</p>
          <div className="footer-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Use</a>
            <a href="#">Accessibility</a>
            <a href="#">Support</a>
          </div>
          <p className="footer-tag">Advancing Science, Accelerating Innovation.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
