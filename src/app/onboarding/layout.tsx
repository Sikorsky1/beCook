import type { Metadata } from "next";

// Only the page title: the page is a client component and cannot export metadata.
export const metadata: Metadata = { title: "Primeros pasos · beCook" };

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
