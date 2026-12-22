import type { Metadata } from "next";

// Only the page title: the page is a client component and cannot export metadata.
export const metadata: Metadata = { title: "Crear cuenta · beCook" };

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
