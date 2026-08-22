const AdminLoading = ({ label = "Loading..." }) => (
  <div className="text-center py-5">
    <div className="spinner-border text-accent" role="status">
      <span className="visually-hidden">{label}</span>
    </div>
  </div>
);

export default AdminLoading;
