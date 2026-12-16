import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const ICON_MAP = {
  error: AlertCircle,
  success: CheckCircle2,
  info: Info,
};

export function AlertBanner({ type = 'info', message, onClose }) {
  if (!message) return null;

  const Icon = ICON_MAP[type] || Info;

  return (
    <div className={`alert-banner alert-${type}`} role="alert">
      <div className="alert-content">
        <Icon size={18} />
        <span>{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          className="icon-btn"
          onClick={onClose}
          aria-label="Dismiss notification"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

