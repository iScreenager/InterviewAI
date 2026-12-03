import { Check } from "lucide-react";

interface SetupProgressProps {
  steps: readonly string[];
  currentStep: number;
  completedSteps?: readonly number[];
  skippedSteps?: readonly number[];
  showLabels?: boolean;
  label?: string;
}

export const SetupProgress = ({
  steps,
  currentStep,
  completedSteps,
  skippedSteps = [],
  showLabels = true,
  label = "Interview setup progress",
}: SetupProgressProps) => (
  <nav aria-label={label} className={showLabels ? "mb-6" : ""}>
    <ol className={`flex ${showLabels ? "" : "flex-wrap justify-center gap-2 sm:gap-3"}`}>
      {steps.map((step, index) => {
        const isComplete = completedSteps
          ? completedSteps.includes(index)
          : index < currentStep;
        const isSkipped = skippedSteps.includes(index);
        const isCurrent = index === currentStep;

        return (
          <li
            key={step}
            aria-current={isCurrent ? "step" : undefined}
            aria-label={`${step}: ${isCurrent ? "current" : isSkipped ? "skipped" : isComplete ? (completedSteps ? "answered" : "complete") : "upcoming"}`}
            className={`relative flex flex-col items-center gap-2 text-center ${showLabels ? "flex-1" : ""}`}
          >
            {showLabels && index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute left-1/2 top-4 h-0.5 w-full ${
                  isComplete ? "bg-blue-600" : "bg-gray-200"
                }`}
              />
            )}
            <span
              className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border text-sm font-medium ${
                isComplete
                  ? completedSteps
                    ? "border-green-600 bg-green-600 text-white"
                    : "border-blue-600 bg-blue-600 text-white"
                  : isSkipped
                    ? "border-amber-500 bg-amber-500 text-white"
                  : isCurrent
                    ? "border-blue-600 bg-blue-600 text-white ring-4 ring-blue-100"
                    : "border-gray-300 bg-white text-gray-500"
              }`}
            >
              {isComplete && showLabels ? <Check aria-hidden="true" className="h-4 w-4" /> : index + 1}
            </span>
            {showLabels && <span
              className={`text-xs sm:text-sm ${
                isCurrent ? "font-semibold text-gray-900" : "text-gray-500"
              }`}
            >
              {step}
            </span>}
          </li>
        );
      })}
    </ol>
  </nav>
);
