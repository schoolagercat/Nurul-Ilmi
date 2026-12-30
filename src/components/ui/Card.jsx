export default function Card({
  children,
  variant = 'white',
  className = '',
  hover = false,
  ...props
}) {
  const variantStyles = {
    white: 'bg-white text-ink border border-primary/15',
    primary: 'bg-primary text-white border border-primary',
    soft: 'bg-mist text-ink border border-primary/15',
    outline: 'bg-white/75 text-ink border border-primary/20',
  };

  const hoverStyles = hover
    ? 'transition-colors duration-150 hover:border-primary/40'
    : '';

  return (
    <div
      className={`rounded-3xl p-5 sm:p-6 ${variantStyles[variant] || variantStyles.white} ${hoverStyles} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
