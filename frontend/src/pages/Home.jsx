import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import FeatureCard from "../components/FeatureCard";
import "../styles/Home.css";

import { Link } from "react-router-dom";
import { Users, BookOpen, CalendarDays, BookMarked } from "lucide-react";

function Home() {
  const features = [
    {
      icon: Users,
      number: "01",
      title: "Department Management",
      description: "Create and manage academic departments in one place.",
    },
    {
      icon: BookOpen,
      number: "02",
      title: "Course Management",
      description: "Organize courses and connect them with departments.",
    },
    {
      icon: CalendarDays,
      number: "03",
      title: "Semester Management",
      description: "Structure semesters and manage academic years.",
    },
    {
      icon: BookMarked,
      number: "04",
      title: "Subject Management",
      description: "Manage subject codes, credits and subject types.",
    },
  ];

  return (
    <>
      <Navbar />

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="hero-label">SMART ACADEMIC MANAGEMENT</span>

            <h1>
              Simplify Academic Management.
              <span> Organize Everything.</span>
            </h1>

            <p>
              Manage departments, courses, semesters and subjects through one
              centralized academic management platform.
            </p>

            <div className="hero-actions">
              <Link to="/login" className="primary-btn">
                Get Started →
              </Link>

              <a href="#about" className="secondary-btn">
                Learn More
              </a>
            </div>
          </div>

          <div className="hero-preview">
            <div className="preview-heading">
              <div>
                <span>COURSEHUB OVERVIEW</span>
                <h3>Academic Dashboard</h3>
              </div>
              <span className="demo-badge">Demo</span>
            </div>

            <div className="preview-stats">
              <div className="preview-stat">
                <span>Departments</span>
                <h2>01</h2>
              </div>

              <div className="preview-stat">
                <span>Courses</span>
                <h2>01</h2>
              </div>

              <div className="preview-stat">
                <span>Semesters</span>
                <h2>08</h2>
              </div>

              <div className="preview-stat">
                <span>Subjects</span>
                <h2>08</h2>
              </div>
            </div>

            <div className="preview-bottom">
              <span>Academic Year</span>
              <strong>2026 – 2027</strong>
            </div>
          </div>
        </section>

        <section className="features-section" id="features">
          <div className="section-heading">
            <span>OUR FEATURES</span>
            <h2>Everything You Need in One Place</h2>
            <p>A structured approach to managing academic information.</p>
          </div>

          <div className="features-grid">
            {features.map((feature) => (
              <FeatureCard key={feature.number} {...feature} />
            ))}
          </div>
        </section>

        <section className="about-section" id="about">
          <h2>Make Academic Management Simpler.</h2>
          <p>
            CourseHub brings your academic structure together in one organized
            platform.
          </p>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Home;
