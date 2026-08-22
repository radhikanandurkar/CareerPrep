import { Link } from "react-router-dom";
import "../../styles/landing.css";

const scrollToSection = (id) => (e) => {
  const el = document.getElementById(id);
  if (el) {
    e.preventDefault();
    el.scrollIntoView({ behavior: "smooth" });
  }
};

const Footer = () => {
  return (
    <footer className="lp-footer text-white-50 pt-5 mt-auto">
      <div className="container lp-container">
        <div className="row gy-4 pb-4">
          <div className="col-lg-4">
            <Link to="/" className="lp-footer-brand text-decoration-none d-flex align-items-center gap-2 mb-3">
              <i className="bi bi-mortarboard-fill text-accent"></i>
              CareerPrep
            </Link>
            <p className="lp-footer-desc small mb-3" style={{ maxWidth: "22rem" }}>
              A single portal for aptitude practice, coding rounds, mock interviews, resumes
              and campus drive timelines — built specifically for placement season.
            </p>
            <div className="lp-footer-social">
              <i className="bi bi-github" aria-hidden="true"></i>
              <i className="bi bi-linkedin" aria-hidden="true"></i>
              <i className="bi bi-envelope" aria-hidden="true"></i>
            </div>
          </div>

          <div className="col-6 col-lg-2">
            <div className="lp-footer-heading">Product</div>
            <ul className="lp-footer-links">
              <li><a href="#features" onClick={scrollToSection("features")}>Features</a></li>
              <li><a href="#how-it-works" onClick={scrollToSection("how-it-works")}>How it works</a></li>
              <li><a href="#journey" onClick={scrollToSection("journey")}>The journey</a></li>
              <li><a href="#why" onClick={scrollToSection("why")}>Why CareerPrep</a></li>
            </ul>
          </div>

          <div className="col-6 col-lg-2">
            <div className="lp-footer-heading">Account</div>
            <ul className="lp-footer-links">
              <li><Link to="/register">Create account</Link></li>
              <li><Link to="/login">Log in</Link></li>
              <li><Link to="/dashboard">Dashboard</Link></li>
            </ul>
          </div>

          <div className="col-lg-4">
            <div className="lp-footer-heading">Prep tracks</div>
            <ul className="lp-footer-links">
              <li><span>Aptitude &amp; Coding</span></li>
              <li><span>Mock Interviews</span></li>
              <li><span>Resume Builder</span></li>
              <li><span>Company Directory</span></li>
            </ul>
          </div>
        </div>

        <div className="lp-footer-bottom py-4 d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
          <span className="small">
            &copy; {new Date().getFullYear()} CareerPrep. Built for students, by students.
          </span>
          <span className="small">College Placement Preparation Portal</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
