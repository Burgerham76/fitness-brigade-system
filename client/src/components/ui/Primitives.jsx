import { X, CheckCircle2, AlertCircle } from 'lucide-react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  onClick,
  ...props
}) {
  const variants = {
    primary: 'bg-[#CC0000] hover:bg-[#A80000] text-white border border-transparent',
    dark: 'bg-[#0A0A0A] hover:bg-zinc-800 text-white border border-transparent',
    secondary: 'bg-white hover:bg-zinc-50 text-[#0A0A0A] border border-zinc-200',
    ghost: 'bg-transparent hover:bg-zinc-100 text-zinc-700 border border-transparent',
    danger: 'bg-red-50 hover:bg-red-100 text-[#CC0000] border border-red-200',
  };
  const sizes = {
    sm: 'h-8 px-3 text-xs rounded-lg',
    md: 'h-10 px-4 text-sm rounded-lg',
    lg: 'h-11 px-5 text-sm rounded-lg',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`fb-btn inline-flex items-center justify-center gap-2 font-semibold tracking-tight cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({ children, className = '', interactive = false }) {
  return (
    <div
      className={`bg-white border border-zinc-200 rounded-xl ${
        interactive ? 'fb-card-interactive' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function StatusBadge({ status }) {
  const map = {
    ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    VERIFIED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    ACCEPTED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Operational: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
    RESERVED: 'bg-amber-50 text-amber-800 border-amber-200',
    BOOKED: 'bg-blue-50 text-blue-700 border-blue-200',
    'Maintenance Required': 'bg-amber-50 text-amber-800 border-amber-200',
    EXPIRED: 'bg-zinc-100 text-zinc-600 border-zinc-200',
    INACTIVE: 'bg-zinc-100 text-zinc-600 border-zinc-200',
    REJECTED: 'bg-red-50 text-[#CC0000] border-red-200',
    'Out of Order': 'bg-red-50 text-[#CC0000] border-red-200',
    ARCHIVED: 'bg-zinc-100 text-zinc-500 border-zinc-200',
  };
  const style = map[status] || 'bg-zinc-100 text-zinc-700 border-zinc-200';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold rounded-md border ${style}`}>
      {status}
    </span>
  );
}

export function StatTile({ label, value, hint, accent = false }) {
  return (
    <Card className="p-5">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">{label}</p>
      <p className={`mt-2 text-2xl sm:text-3xl font-bold tabular-nums tracking-tight ${accent ? 'text-[#CC0000]' : 'text-[#0A0A0A]'}`}>
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
    </Card>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-zinc-200">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#0A0A0A] tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-zinc-500 mt-1">{subtitle}</p>}
      </div>
      {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, subtitle, children, maxWidth = 'max-w-lg' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]">
      <div
        className={`w-full ${maxWidth} bg-white border border-zinc-200 rounded-xl shadow-2xl overflow-hidden`}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-zinc-200">
          <div>
            <h2 className="text-base font-bold text-[#0A0A0A]">{title}</h2>
            {subtitle && <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-[#0A0A0A] hover:bg-zinc-100 transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm',
  variant = 'danger',
  loading = false,
  requireReason = false,
  reasonLabel = 'Reason',
  reasonPlaceholder = 'Provide a clear reason...',
  reasonValue = '',
  onReasonChange,
  reasonError = '',
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
      <div className="space-y-4">
        <p className="text-sm text-zinc-600 leading-relaxed">{message}</p>
        {requireReason && (
          <div>
            <label htmlFor="confirm-reason" className="block text-xs font-semibold text-zinc-700 mb-1.5">
              {reasonLabel}
            </label>
            <textarea
              id="confirm-reason"
              rows={3}
              value={reasonValue}
              onChange={(e) => onReasonChange?.(e.target.value)}
              placeholder={reasonPlaceholder}
              className="w-full p-3 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-[#0A0A0A]"
            />
            {reasonError && (
              <p className="mt-1.5 text-xs font-medium text-[#CC0000]">{reasonError}</p>
            )}
          </div>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            variant={variant === 'danger' ? 'primary' : variant}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Processing...' : confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function Toast({ toast }) {
  if (!toast) return null;
  const isErr = toast.type === 'error';
  return (
    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#0A0A0A] text-white text-sm font-medium shadow-xl border border-zinc-800">
      {isErr ? (
        <AlertCircle className="w-4 h-4 text-[#CC0000] shrink-0" />
      ) : (
        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
      )}
      <span>{toast.message}</span>
    </div>
  );
}

export function InputField({ label, id, className = '', ...props }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-zinc-700 mb-1.5">
          {label}
        </label>
      )}
      <input
        id={id}
        className="w-full h-10 px-3 text-sm bg-white border border-zinc-200 rounded-lg text-[#0A0A0A] placeholder:text-zinc-400 focus:outline-none focus:border-[#0A0A0A] transition"
        {...props}
      />
    </div>
  );
}

export function SelectField({ label, id, children, className = '', ...props }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-zinc-700 mb-1.5">
          {label}
        </label>
      )}
      <select
        id={id}
        className="w-full h-10 px-3 text-sm bg-white border border-zinc-200 rounded-lg text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A] transition"
        {...props}
      >
        {children}
      </select>
    </div>
  );
}
