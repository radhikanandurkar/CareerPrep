import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Link } from "react-router-dom";
import "../styles/landing.css";

/* ---------- content ---------- */

const marqueeTags = [
  "Aptitude",
  "DSA & Coding",
  "Mock Interviews",
  "Resume Builder",
  "Company Directory",
  "Progress Tracking",
];

const features = [
  {
    icon: "bi-journal-check",
    title: "Aptitude & Coding Tracks",
    desc: "Structured practice sets modeled on real placement drives, from quantitative aptitude to DSA.",
  },
  {
    icon: "bi-calendar2-week",
    title: "Drive Timelines",
    desc: "Keep every campus drive, application deadline and interview slot on one running timeline.",
  },
  {
    icon: "bi-camera-video-fill",
    title: "Mock Interviews",
    desc: "Book a mock interview slot, get scored feedback, and walk into the real round rehearsed.",
  },
  {
    icon: "bi-file-earmark-person-fill",
    title: "Resume Builder",
    desc: "Put together an ATS-friendly resume using guided, placement-focused templates.",
  },
  {
    icon: "bi-building",
    title: "Company Directory",
    desc: "Browse the companies visiting your campus and track your application status with each.",
  },
  {
    icon: "bi-graph-up-arrow",
    title: "Progress Tracking",
    desc: "See your prep streak and weak areas at a glance before the next drive lands.",
  },
];

const steps = [
  {
    title: "Create your profile",
    desc: "Tell us your branch, batch and the roles you're targeting.",
  },
  {
    title: "Follow your track",
    desc: "Work through aptitude, coding and interview modules built for your goals.",
  },
  {
    title: "Track every drive",
    desc: "Log deadlines, rounds and offers as each campus drive comes in.",
  },
  {
    title: "Walk in ready",
    desc: "Arrive at every interview with a rehearsed, tracked, complete prep history.",
  },
];

const journeyPhases = [
  {
    roman: "I",
    meta: "Weeks 1–3",
    title: "Foundation",
    desc: "Set up your profile, benchmark your starting point, and build core aptitude and communication fundamentals.",
    tags: ["Profile setup", "Quant basics", "Verbal ability"],
  },
  {
    roman: "II",
    meta: "Weeks 4–8",
    title: "Skill Building",
    desc: "Move through structured DSA problem sets and timed coding rounds while drafting your first resume.",
    tags: ["DSA practice", "Coding rounds", "Resume draft"],
  },
  {
    roman: "III",
    meta: "Weeks 9–11",
    title: "Simulation",
    desc: "Rehearse under real conditions with mock interviews, timed mock tests and group discussion practice.",
    tags: ["Mock interviews", "Timed tests", "Group discussions"],
  },
  {
    roman: "IV",
    meta: "Week 12+",
    title: "Placement Ready",
    desc: "Track live applications, log every interview round, and compare offers as they arrive.",
    tags: ["Applications", "Interview log", "Offer comparison"],
  },
];

const whyPoints = [
  {
    title: "Placement-specific, not generic",
    desc: "Tracks mirror real campus drive formats — not a repackaged general interview course.",
  },
  {
    title: "One portal, not five tabs",
    desc: "Aptitude, coding, mock interviews, resume and drive tracking live in a single place.",
  },
  {
    title: "Built around your timeline",
    desc: "Every drive and deadline stays visible right next to your actual prep progress.",
  },
  {
    title: "Free to start",
    desc: "Create an account and begin your first track today — no trial, no paywall.",
  },
];

const stats = [
  { target: 1000, suffix: "+", label: "Practice problems across aptitude & coding" },
  { target: 6, suffix: "", label: "Structured prep tracks in one portal" },
  { target: 100, suffix: "%", label: "Free to create an account" },
  { target: null, display: "24/7", label: "Access your dashboard, any time" },
];

/* ---------- helpers ---------- */

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
};

const staggerParent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09 } },
};

const CountUp = ({ target, suffix = "", duration = 1.2 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / (duration * 1000), 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, target, duration]);

  return (
    <span ref={ref}>
      {value.toLocaleString()}
      <span className="accent">{suffix}</span>
    </span>
  );
};

/* ---------- page ---------- */

const Home = () => {
  return (
    <>
      {/* 1. Hero */}
      <section className="lp-hero text-white">
        <div className="container lp-container py-5 py-lg-6 position-relative">
          <div className="row align-items-center gy-5 py-4 py-lg-5">
            <motion.div
              className="col-lg-7"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <span className="eyebrow d-inline-block mb-3">
                College Placement Preparation Portal
              </span>
              <h1 className="lp-heading lp-hero-headline fw-bold mb-3">
                Walk into placement season already prepared.
              </h1>
              <p className="lead text-white-50 lp-hero-sub mb-4">
                CareerPrep brings your aptitude practice, coding rounds, mock interviews,
                resume, drive schedules and progress into a single portal built specifically
                for campus placements.
              </p>
              <div className="d-flex flex-wrap gap-3 mb-4">
                <Link to="/register" className="btn btn-accent btn-lg px-4">
                  Create free account
                </Link>
                <Link to="/login" className="btn btn-outline-light btn-lg px-4">
                  I already have an account
                </Link>
              </div>
              <div className="lp-hero-meta d-flex flex-wrap align-items-center gap-3">
                <span><i className="bi bi-check2 me-1"></i>No credit card needed</span>
                <span><i className="bi bi-check2 me-1"></i>Built for campus placements</span>
              </div>
            </motion.div>

            <motion.div
              className="col-lg-5"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
            >
              <div className="lp-preview-card">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <span className="eyebrow mb-0">This week's prep</span>
                  <i className="bi bi-lightning-charge-fill text-accent"></i>
                </div>
                <h6 className="fw-semibold text-white mb-1">Data Structures — Arrays &amp; Strings</h6>
                <div className="progress my-3" style={{ height: "6px", backgroundColor: "rgba(248,243,231,0.12)" }}>
                  <div className="progress-bar" style={{ width: "68%", backgroundColor: "var(--cp-amber)" }}></div>
                </div>
                <small className="d-block mb-3" style={{ color: "rgba(248,243,231,0.55)" }}>
                  68% complete &middot; 12 of 18 problems
                </small>

                <div className="lp-preview-row">
                  <span>Aptitude — Time &amp; Work</span>
                  <span className="badge-track">On track</span>
                </div>
                <div className="lp-preview-row">
                  <span>Mock interview — Fri, 4:00 PM</span>
                  <span className="badge-track">Booked</span>
                </div>
                <div className="lp-preview-row">
                  <span>Resume — Final review</span>
                  <span className="badge-track">Pending</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="lp-marquee-wrap">
          <div className="lp-marquee-track">
            {[...marqueeTags, ...marqueeTags].map((tag, i) => (
              <span key={`${tag}-${i}`}>{tag}</span>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Features */}
      <section id="features" className="lp-section py-5">
        <div className="container lp-container py-4 py-lg-5">
          <div className="row mb-4">
            <div className="col-lg-7">
              <div className="lp-eyebrow-row">
                <span className="eyebrow">What's inside</span>
                <span className="lp-eyebrow-rule"></span>
              </div>
              <h2 className="lp-heading display-6 fw-bold mb-0">
                Everything a placement season demands, in one place.
              </h2>
            </div>
          </div>

          <motion.div
            className="row"
            variants={staggerParent}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
          >
            {features.map((f, i) => (
              <motion.div className="col-md-6" key={f.title} variants={fadeUp}>
                <div className="lp-feature">
                  <div className="lp-feature-title mb-2">
                    <span className="lp-feature-num">{String(i + 1).padStart(2, "0")}</span>
                    <i className={`bi ${f.icon} lp-feature-icon`}></i>
                  </div>
                  <h3 className="fw-semibold">{f.title}</h3>
                  <p className="text-muted mb-0">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 3. How It Works */}
      <section id="how-it-works" className="lp-section py-5 bg-white-alt" style={{ background: "var(--cp-bg-alt)" }}>
        <div className="container lp-container py-4 py-lg-5">
          <div className="row mb-5">
            <div className="col-lg-7">
              <div className="lp-eyebrow-row">
                <span className="eyebrow">How it works</span>
                <span className="lp-eyebrow-rule"></span>
              </div>
              <h2 className="lp-heading display-6 fw-bold mb-0">
                From sign-up to selection, in four steps.
              </h2>
            </div>
          </div>

          <motion.div
            className="lp-steps"
            variants={staggerParent}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
          >
            {steps.map((s, i) => (
              <motion.div className="lp-step" key={s.title} variants={fadeUp}>
                <span className="lp-step-num">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="fw-semibold">{s.title}</h3>
                <p className="text-muted mb-0">{s.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 4. Placement Preparation Journey */}
      <section id="journey" className="lp-section py-5">
        <div className="container lp-container py-4 py-lg-5">
          <div className="row mb-5">
            <div className="col-lg-7">
              <div className="lp-eyebrow-row">
                <span className="eyebrow">The journey</span>
                <span className="lp-eyebrow-rule"></span>
              </div>
              <h2 className="lp-heading display-6 fw-bold mb-2">
                Your placement preparation journey.
              </h2>
              <p className="text-muted mb-0" style={{ maxWidth: "38rem" }}>
                A typical run through CareerPrep, from your first login to interview day —
                paced across four phases.
              </p>
            </div>
          </div>

          <div className="row">
            <div className="col-lg-9">
              <div className="lp-journey">
                {journeyPhases.map((phase) => (
                  <motion.div
                    className="lp-phase"
                    key={phase.roman}
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.55, ease: "easeOut" }}
                  >
                    <span className="lp-phase-marker"><span></span></span>
                    <span className="lp-phase-meta">{phase.meta}</span>
                    <h3 className="fw-semibold">
                      <span className="lp-phase-roman">{phase.roman}</span>
                      {phase.title}
                    </h3>
                    <p className="text-muted mb-2" style={{ maxWidth: "36rem" }}>
                      {phase.desc}
                    </p>
                    <div>
                      {phase.tags.map((tag) => (
                        <span className="lp-tag" key={tag}>{tag}</span>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Statistics */}
      <section className="lp-stats py-5">
        <div className="container lp-container py-4 py-lg-5">
          <motion.div
            className="row gy-4"
            variants={staggerParent}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
          >
            {stats.map((s) => (
              <motion.div className="col-6 col-lg-3" key={s.label} variants={fadeUp}>
                <div className="lp-stat">
                  <div className="lp-stat-num">
                    {s.target !== null ? <CountUp target={s.target} suffix={s.suffix} /> : s.display}
                  </div>
                  <div className="lp-stat-label">{s.label}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 6. Why CareerPrep */}
      <section id="why" className="lp-section py-5">
        <div className="container lp-container py-4 py-lg-5">
          <div className="row gy-5">
            <motion.div
              className="col-lg-5"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <div className="lp-eyebrow-row">
                <span className="eyebrow">Why CareerPrep</span>
                <span className="lp-eyebrow-rule"></span>
              </div>
              <p className="lp-why-statement">
                Built for campus placements — not repurposed as a generic interview-prep tool.
              </p>
            </motion.div>

            <div className="col-lg-7">
              {whyPoints.map((p, i) => (
                <motion.div
                  className="lp-why-point"
                  key={p.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.5, delay: i * 0.08, ease: "easeOut" }}
                >
                  <span className="lp-why-num">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="fw-semibold">{p.title}</h3>
                    <p className="text-muted mb-0">{p.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. CTA */}
      <section className="lp-cta py-5">
        <div className="container lp-container py-4 py-lg-5">
          <motion.div
            className="row align-items-center gy-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="col-lg-8">
              <h2 className="lp-heading lp-cta-heading fw-bold mb-2">
                Your placement season starts with a single track.
              </h2>
              <p className="text-muted mb-0">
                Create an account and pick up your first aptitude, coding or interview track today.
              </p>
            </div>
            <div className="col-lg-4 d-flex flex-wrap gap-3 justify-content-lg-end">
              <Link to="/register" className="btn btn-accent btn-lg px-4">
                Create free account
              </Link>
              <Link to="/login" className="btn btn-outline-dark btn-lg px-4">
                Log in
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
};

export default Home;
