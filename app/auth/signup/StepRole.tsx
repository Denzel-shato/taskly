"use client";
import { ArrowRight } from "lucide-react";
import { Button } from "@/app/components/taskly/primitives/Button";
import RoleSelector, { type Role } from "../RoleSelector";

export default function StepRole({ selected, onSelect, onNext }: {
  selected: Role | null; onSelect: (role: Role) => void; onNext: () => void;
}) {
  return (
    <>
      <h1>How will you use Taskly?</h1>
      <p className="taskly-entry-intro">Choose the account that fits your work.</p>
      <RoleSelector selected={selected} onSelect={onSelect} />
      <Button onClick={onNext} disabled={!selected} className="taskly-entry-submit">Continue <ArrowRight size={16} aria-hidden="true" /></Button>
    </>
  );
}
