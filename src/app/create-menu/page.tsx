import type { Metadata } from "next";
import { Suspense } from "react";

import CreateMenuPage from "@/components/pages/CreateMenuPage";

export const metadata: Metadata = { title: "Crear menú · beCook" };

export default function CreateMenuRoute() {
  return (
    <Suspense fallback={null}>
      <CreateMenuPage />
    </Suspense>
  );
}
