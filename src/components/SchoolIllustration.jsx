export default function SchoolIllustration({ className = '' }) {
  return (
    <svg
      viewBox="0 0 520 390"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Ilustrasi gedung SD Muhammadiyah Nurul Ilmi Karangdowo di antara perbukitan hijau dan matahari kuning"
      className={`w-full h-auto select-none ${className}`}
    >
      <defs>
        <clipPath id="schoolBlobClip">
          <path d="M58 188C46 112 96 48 184 36C276 24 388 18 446 66C504 114 504 220 462 288C420 356 320 342 222 362C124 382 70 264 58 188Z" />
        </clipPath>
      </defs>

      {/* Organic mint-sky blob */}
      <path
        d="M58 188C46 112 96 48 184 36C276 24 388 18 446 66C504 114 504 220 462 288C420 356 320 342 222 362C124 382 70 264 58 188Z"
        fill="#CFE4DD"
      />

      {/* Clipped interior scene */}
      <g clipPath="url(#schoolBlobClip)">
        {/* Sun */}
        <circle cx="406" cy="86" r="32" fill="#F2B81F" />

        {/* Back rolling hill */}
        <path
          d="M20 262C96 208 182 208 268 238C354 268 430 220 515 246V395H20V262Z"
          fill="#78BC6B"
        />

        {/* Front rolling hill */}
        <path
          d="M20 302C116 266 226 286 330 296C404 302 460 282 515 270V395H20V302Z"
          fill="#55A153"
        />

        {/* Soft bottom grass highlight */}
        <path
          d="M20 342C130 326 260 330 515 316V395H20V342Z"
          fill="#4A9648"
        />

        {/* Pathway */}
        <path
          d="M245 294L287 294L324 390L208 390L245 294Z"
          fill="#EFE5C9"
        />

        {/* School building body */}
        <rect x="172" y="196" width="188" height="106" rx="4" fill="#FBF7EA" />
        {/* Subtle bottom plinth */}
        <rect x="172" y="295" width="188" height="7" fill="#EAE2CA" />

        {/* Roof shadow */}
        <polygon points="154,199 378,199 364,205 168,205" fill="#0B3D24" opacity="0.14" />

        {/* Roof */}
        <polygon points="154,199 266,126 378,199" fill="#14683B" />

        {/* Circular attic window */}
        <circle cx="266" cy="171" r="14.5" fill="#77B5BD" />
        <circle cx="266" cy="171" r="14.5" stroke="#0B3D24" strokeOpacity="0.1" strokeWidth="2" />

        {/* Left window */}
        <rect x="192" y="218" width="38" height="29" rx="4" fill="#77B5BD" />
        <line x1="211" y1="218" x2="211" y2="247" stroke="#FBF7EA" strokeWidth="1.5" opacity="0.35" />

        {/* Right window */}
        <rect x="302" y="218" width="38" height="29" rx="4" fill="#77B5BD" />
        <line x1="321" y1="218" x2="321" y2="247" stroke="#FBF7EA" strokeWidth="1.5" opacity="0.35" />

        {/* Arched door */}
        <path
          d="M244 302V267C244 254.85 253.85 245 266 245C278.15 245 288 254.85 288 267V302H244Z"
          fill="#855233"
        />
        <circle cx="278" cy="276" r="2.6" fill="#F2B81F" opacity="0.7" />

        {/* Left tall tree */}
        <rect x="96" y="266" width="8" height="44" rx="3" fill="#855233" />
        <ellipse cx="100" cy="232" rx="32" ry="44" fill="#2E9E5B" />
        <path
          d="M100 188C117 188 132 208 132 232C132 256 117 276 100 276V188Z"
          fill="#268A4F"
        />

        {/* Small lime tree left */}
        <rect x="132" y="282" width="7" height="36" rx="2.5" fill="#855233" />
        <ellipse cx="135.5" cy="264" rx="22" ry="28" fill="#8FCB5E" />
        <path
          d="M135.5 236C148 236 157.5 248.5 157.5 264C157.5 279.5 148 292 135.5 292V236Z"
          fill="#7DBA4D"
        />

        {/* Right tall tree */}
        <rect x="424" y="266" width="8" height="46" rx="3" fill="#855233" />
        <ellipse cx="428" cy="232" rx="34" ry="45" fill="#2E9E5B" />
        <path
          d="M428 187C446 187 462 207 462 232C462 257 446 277 428 277V187Z"
          fill="#268A4F"
        />
      </g>
    </svg>
  );
}
