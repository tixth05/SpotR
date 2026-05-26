export function StepIndicator({ step }: { step: 1 | 2 | 3 }) {
  return (
    <p className="text-center text-sm text-muted mb-6">
      Step {step} of 3
    </p>
  );
}
