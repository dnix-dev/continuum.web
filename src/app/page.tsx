import { LandingPage } from "@/components/landing/LandingPage";
import { landingData } from "@/server/landing";

// Read at request time, so building the app needs no database or network.
export const dynamic = "force-dynamic";

export default async function Home() {
  return <LandingPage data={await landingData()} />;
}
