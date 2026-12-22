import type { Metadata } from "next";

// Only the page title: the page is a client component and cannot export metadata.
export const metadata: Metadata = { title: "Nueva contraseña · beCook" };

export default function ResetPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
