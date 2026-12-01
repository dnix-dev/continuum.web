import type { Metadata } from "next";
import { HomeLink } from "@/components/info/HomeLink";
import { ProblemScreen } from "@/components/info/ProblemScreen";

export const metadata: Metadata = { title: "Page not found · Continuum" };

export default function NotFound() {
  return (
    <ProblemScreen
      title="Page not found"
      description="There's nothing at this address. It may be mistyped, or the page has moved."
    >
      <HomeLink />
    </ProblemScreen>
  );
}
