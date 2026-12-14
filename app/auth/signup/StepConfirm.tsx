import Link from "next/link";
import type { Role } from "../RoleSelector";

export default function StepConfirm({ role }: { role: Role }) {
  return (
    <>
      <h1>Verify your email</h1>
      <p className="taskly-entry-intro">Before opening your {role === "agency" ? "workspace" : "client portal"}, confirm your email address using the verification link.</p>
      <Link className="taskly-button taskly-button--primary taskly-entry-submit" href="/auth/verify-email">Continue to verification</Link>
    </>
  );
}
