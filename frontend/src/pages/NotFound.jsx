import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <section className="py-5">
      <div className="container py-5 text-center">
        <i className="bi bi-signpost-split display-1 text-accent"></i>
        <h1 className="font-display fw-bold mt-3">404</h1>
        <p className="text-muted mb-4">This page hasn't been built yet.</p>
        <Link to="/" className="btn btn-primary">
          Back to home
        </Link>
      </div>
    </section>
  );
};

export default NotFound;
