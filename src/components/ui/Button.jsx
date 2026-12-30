import { Link } from 'react-router-dom';

const variantClasses = {
  primary:
    'bg-primary text-white hover:bg-primary-dark focus-visible:ring-primary/40',
  outline:
    'border-[1.5px] border-primary text-primary bg-transparent hover:bg-primary/8 focus-visible:ring-primary/30',
  soft: 'bg-soft-green text-primary-dark hover:bg-[#c8e7a8] focus-visible:ring-fresh/30',
  accent:
    'bg-accent text-ink hover:bg-[#e0a812] focus-visible:ring-accent/40',
  white:
    'bg-white text-primary hover:bg-surface focus-visible:ring-white/40',
};

const sizeClasses = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-6 py-2.5 text-sm',
  lg: 'px-7 py-3 text-sm sm:text-[15px]',
};

export default function Button({
  children,
  to,
  href,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-full font-extrabold transition duration-150 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer ${variantClasses[variant] || variantClasses.primary} ${sizeClasses[size] || sizeClasses.md} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
