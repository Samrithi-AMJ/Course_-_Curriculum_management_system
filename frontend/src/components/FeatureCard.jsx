import { ArrowUpRight } from "lucide-react";
import "../styles/FeatureCard.css";

function FeatureCard({ icon: Icon, number, title, description }) {
  return (
    <div className="feature-card">
      <div className="feature-card-header">
        <div className="feature-card-icon">
          <Icon size={22} />
        </div>

        <span className="feature-number">{number}</span>
      </div>

      <h3>{title}</h3>

      <p>{description}</p>

      <div className="feature-card-link">
        Explore <ArrowUpRight size={16} />
      </div>
    </div>
  );
}

export default FeatureCard;
