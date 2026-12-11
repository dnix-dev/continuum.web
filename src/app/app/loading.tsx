import { AppSkeleton } from "@/components/layout/AppSkeleton";

// Shown at once while the page checks the session and loads the library, so
// opening the app never waits on a blank screen.
export default function Loading() {
  return <AppSkeleton />;
}
