import type { Metadata } from "next";
import { AppGate } from "@/components/layout/AppGate";

export const metadata: Metadata = { title: "Dashboard · Continuum" };

export default function AppPage() {
  return <AppGate />;
}
