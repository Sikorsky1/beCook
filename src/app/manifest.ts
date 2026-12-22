import type { MetadataRoute } from "next";

// «Añadir a pantalla de inicio»: opens on the week, without the browser bar. The theme colour must
// be a literal here: it matches --background in globals.css (checked in tests/platform.test.cjs).
const background = "rgb(255, 246, 237)";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/week",
    name: "beCook",
    short_name: "beCook",
    description: "Planifica tu menú semanal de forma simple.",
    lang: "es",
    start_url: "/week",
    display: "standalone",
    background_color: background,
    theme_color: background,
    icons: [
      { src: "/becook-icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/becook-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
