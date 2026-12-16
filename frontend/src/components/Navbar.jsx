import { GraduationCap, ArrowRight, Menu, X } from "lucide-react";
import { useState } from "react";
import "../styles/Navbar.css";
import { Link } from "react-router-dom";
function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="navbar">
      <a href="#home" className="navbar-brand">
        <div className="navbar-logo">
          <GraduationCap size={23} />
        </div>
        <span>
          Course<span className="brand-accent">Hub</span>
        </span>
      </a>

      <nav className={`navbar-links ${menuOpen ? "show-menu" : ""}`}>
        <a href="#home" onClick={() => setMenuOpen(false)}>
          Home
        </a>
        <a href="#features" onClick={() => setMenuOpen(false)}>
          Features
        </a>
        <a href="#about" onClick={() => setMenuOpen(false)}>
          About
        </a>
      </nav>

      <Link to="/login" className="navbar-button">
        Get Started <ArrowRight size={16} />
      </Link>

      <button
        className="navbar-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
      >
        {menuOpen ? <X size={23} /> : <Menu size={23} />}
      </button>
    </header>
  );
}

export default Navbar;
