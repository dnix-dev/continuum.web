import { Button } from "@/components/ui/Button";

/** Placeholder icon until real Google sign-in and its branding rules apply. */
export function GoogleButton({
  loading,
  disabled,
  onClick,
}: {
  loading: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      variant="secondary"
      className="w-full"
      disabled={disabled}
      onClick={onClick}
    >
      <span
        aria-hidden="true"
        className="flex size-5 items-center justify-center rounded-full bg-surface text-caption font-semibold"
      >
        G
      </span>
      {loading ? "Connecting…" : "Continue with Google"}
    </Button>
  );
}
