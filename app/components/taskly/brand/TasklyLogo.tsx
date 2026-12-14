type TasklyLogoProps = {
  size?: number;
};

/** The shared Taskly mark used by the public site and authenticated workspaces. */
export function TasklyLogo({ size = 40 }: TasklyLogoProps) {
  return (
    <span
      className="taskly-logo-mark"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" fill="none" className="taskly-logo-mark__svg">
        <defs>
          <linearGradient
            id="tasklyGradientNav"
            x1="0"
            y1="0"
            x2="48"
            y2="48"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#38BDF8" />
            <stop offset="0.55" stopColor="#2563EB" />
            <stop offset="1" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>
        <rect width="48" height="48" rx="14" fill="url(#tasklyGradientNav)" />
        <path d="M14 15H34V20H27V34H21V20H14V15Z" fill="#07111F" />
        <path d="M27 20L34 27V34H27V20Z" fill="#FFFFFF" opacity="0.08" />
      </svg>
    </span>
  );
}
