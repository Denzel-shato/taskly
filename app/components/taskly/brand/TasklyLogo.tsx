type TasklyLogoProps = {
  size?: number;
};

/** The single approved Taskly mark, shared by the public site and workspaces. */
export function TasklyLogo({ size = 40 }: TasklyLogoProps) {
  return (
    <span
      className="taskly-brand__mark"
      style={{ width: size, height: size, fontSize: size * 0.66 }}
      aria-hidden="true"
    >
      T
    </span>
  );
}
