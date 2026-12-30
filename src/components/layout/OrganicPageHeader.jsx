import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function OrganicPageHeader({
  title,
  subtitle,
  badge,
  breadcrumbs = [],
}) {
  return (
    <section className="chalk-grid rounded-b-[2.5rem] bg-primary-dark text-white">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-6 sm:py-10 lg:px-8">
        {breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-soft-green"
          >
            <Link to="/" className="hover:underline">
              Beranda
            </Link>
            {breadcrumbs.map((crumb, index) => (
              <span key={crumb.label} className="inline-flex items-center gap-1.5">
                <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                {crumb.to && index < breadcrumbs.length - 1 ? (
                  <Link to={crumb.to} className="hover:underline">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-white/70">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}

        {badge && (
          <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-accent">
            {badge}
          </p>
        )}

        <div className="flex items-center gap-3">
          <span className="h-6 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl lg:text-4xl">
            {title}
          </h1>
        </div>

        {subtitle && (
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
