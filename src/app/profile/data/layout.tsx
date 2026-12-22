import type { Metadata } from "next";

// Only the page title: the page is a client component and cannot export metadata.
export const metadata: Metadata = { title: "Tus datos · beCook" };

export default function ProfileDataLayout({ children }: { children: React.ReactNode }) {
  return children;
}
