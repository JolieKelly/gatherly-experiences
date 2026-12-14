import { Chip } from "@/components/ui/brand";
import type { CategoryStatus } from "@/content/categories";

export const statusLabel: Record<CategoryStatus, string> = {
  available: "Available now",
  "in-development": "In development",
};

/** "Available now" (live) or "In development" chip for a category. */
export function StatusChip({ status, onColour = false }: { status: CategoryStatus; onColour?: boolean }) {
  if (status === "available") {
    return onColour ? (
      <span className="inline-flex rounded-full bg-white p-0.5">
        <Chip tone="live">{statusLabel.available}</Chip>
      </span>
    ) : (
      <Chip tone="live">{statusLabel.available}</Chip>
    );
  }
  return <Chip tone={onColour ? "light" : "neutral"}>{statusLabel["in-development"]}</Chip>;
}
