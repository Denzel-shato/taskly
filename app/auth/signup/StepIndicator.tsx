export default function StepIndicator({ current }: { current: number }) {
  return (
    <div className="taskly-step-indicator">
      <span>Step {current + 1} of 3</span>
      <span>{["Account type", "Your details", "Email verification"][current]}</span>
      <div className="taskly-step-rule" role="progressbar" aria-label="Account setup progress" aria-valuemin={0} aria-valuemax={3} aria-valuenow={current + 1}>
        <span style={{ width: ((current + 1) / 3 * 100) + "%" }} />
      </div>
    </div>
  );
}
