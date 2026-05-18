import { useState, useEffect } from "react";
import "../../../css/toast.css";

const iconMap = {
  success: "fa-circle-check",
  error: "fa-circle-xmark",
  info: "fa-circle-info",
  warning: "fa-triangle-exclamation",
};

export default function ToastContainer({ toasts, removeToast }) {
  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <ToastItem 
          key={toast.id} 
          toast={toast} 
          onClose={() => removeToast(toast.id)} 
        />
      ))}
    </div>
  );
}

function ToastItem({ toast, onClose }) {
  const [removing, setRemoving] = useState(false);

  const handleClose = () => {
    setRemoving(true);
    setTimeout(() => {
      onClose();
    }, 250);
  };

  const durationStyle = {
    "--toast-duration": `${toast.duration || 4000}ms`,
  };

  return (
    <div
      className={`toast-item ${toast.type} ${removing ? "removing" : ""}`}
      style={durationStyle}
      role="alert"
    >
      <div className="toast-icon">
        <i className={`fa-solid ${iconMap[toast.type] || "fa-circle-info"}`}></i>
      </div>
      <div className="toast-content">
        {toast.title && <div className="toast-title">{toast.title}</div>}
        <div className="toast-message">{toast.message}</div>
      </div>
      <button 
        className="toast-close" 
        onClick={handleClose} 
        aria-label="close"
      >
        <i className="fa-solid fa-xmark"></i>
      </button>
    </div>
  );
}