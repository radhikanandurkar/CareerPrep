const Notification = ({ notice }) => {
  if (!notice) return null;

  const isSuccess = notice.type === "success";
  return (
    <div className={`alert ${isSuccess ? "alert-success" : "alert-danger"} py-2 d-flex align-items-center gap-2 mb-3`} role={isSuccess ? "status" : "alert"}>
      <i className={`bi ${isSuccess ? "bi-check-circle" : "bi-exclamation-circle"}`}></i>
      <span>{notice.message}</span>
    </div>
  );
};

export default Notification;
