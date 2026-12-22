import type { Metadata } from "next";

// Only the page title: the page is a client component and cannot export metadata.
export const metadata: Metadata = { title: "Recuperar contraseña · beCook" };

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
