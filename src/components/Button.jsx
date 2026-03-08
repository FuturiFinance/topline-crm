export default function Button({
  children,
  variant = 'primary',
  size = 'medium',
  icon: Icon,
  disabled = false,
  type = 'button',
  onClick,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      className={`btn btn-${variant} btn-${size} ${className}`}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {Icon && <Icon size={size === 'small' ? 14 : 18} />}
      {children && <span>{children}</span>}
    </button>
  );
}
