const Block = ({ className = "" }) => <div className={`skeleton-block ${className}`}></div>;

const DashboardSkeleton = () => (
  <div aria-busy="true" aria-label="Loading dashboard">
    <Block className="skeleton-title mb-2" />
    <Block className="skeleton-subtitle mb-4" />

    <div className="row g-4 mb-4">
      <div className="col-lg-4">
        <div className="card-cp p-4 h-100">
          <Block className="skeleton-circle mx-auto" />
        </div>
      </div>
      <div className="col-lg-8">
        <div className="row g-3 h-100">
          {Array.from({ length: 4 }).map((_, i) => (
            <div className="col-sm-6" key={i}>
              <div className="card-cp p-4 h-100">
                <Block className="skeleton-icon mb-3" />
                <Block className="skeleton-line-sm mb-2" />
                <Block className="skeleton-line-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>

    <div className="row g-4">
      <div className="col-lg-6">
        <div className="card-cp p-4">
          <Block className="skeleton-chart" />
        </div>
      </div>
      <div className="col-lg-6">
        <div className="card-cp p-4">
          <Block className="skeleton-chart" />
        </div>
      </div>
    </div>
  </div>
);

export default DashboardSkeleton;
