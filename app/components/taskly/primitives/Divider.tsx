export function Divider({ className = "" }: { className?: string }) {
  return <hr className={\`taskly-divider \${className}\`.trim()} />;
}
