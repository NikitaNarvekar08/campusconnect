import { Link } from "react-router-dom";
import { BookOpen, Calculator, FlaskConical, Headphones, Laptop, PenLine } from "lucide-react";

const TILES = [BookOpen, Calculator, Laptop, Headphones, FlaskConical, PenLine];

export default function HeroBanner() {
  function explore() {
    document.getElementById("listings")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <section className="hero">
      <div className="hero__content">
        <span className="hero__eyebrow">Verified campus marketplace</span>
        <h1>Give Your Campus Essentials a Second Life.</h1>
        <p>
          Buy and sell textbooks, calculators, lab gear and more with verified students from your
          campus. Spend less, waste less.
        </p>
        <div className="hero__actions">
          <button type="button" className="btn btn--accent" onClick={explore}>
            Explore Marketplace
          </button>
          <Link to="/sell" className="btn btn--light">
            Sell Your Item
          </Link>
        </div>
      </div>

      <div className="hero__art" aria-hidden="true">
        {TILES.map((Icon, index) => (
          <span key={index} className="hero__tile">
            <Icon size={30} />
          </span>
        ))}
      </div>
    </section>
  );
}