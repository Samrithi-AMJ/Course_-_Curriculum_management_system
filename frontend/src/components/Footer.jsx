import { GraduationCap } from "lucide-react";
import "../styles/Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <a href="#home" className="footer-brand">
        <div className="footer-logo">
          <GraduationCap size={21} />
        </div>
        <span>
          Course<span>Hub</span>
        </span>
      </a>

      <p>© 2026 CourseHub. All rights reserved.</p>

      <span className="footer-tagline">Academic Management Made Simple.</span>
    </footer>
  );
}

export default Footer;
