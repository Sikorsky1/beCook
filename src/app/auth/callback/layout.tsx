import type { Metadata } from "next";

// Only the page title: the page is a client component and cannot export metadata.
export const metadata: Metadata = { title: "Acceso · beCook" };

export default function AuthCallbackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
