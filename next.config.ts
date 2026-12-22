import type { NextConfig } from "next";

// Wave 8: OPENAI_BASE_URL only exists for the local E2E run (simulated OpenAI on 127.0.0.1). On
// Vercel (VERCEL is set in every build there: Production, Preview and Development) it would send
// prompts and the real key to another host, so the build fails before anything is deployed. Local
// builds, the E2E run and CI do not set VERCEL. The AI routes also refuse at runtime
// (blockedOpenAIEndpointResponse) in case the variable is added after the build.
export function assertNoOpenAIBaseUrlOnVercel(env: Record<string, string | undefined> = process.env) {
  if (env.VERCEL?.trim() && env.OPENAI_BASE_URL?.trim()) {
    throw new Error(
      "OPENAI_BASE_URL no está permitida en Vercel: quita la variable del entorno y vuelve a desplegar.",
    );
  }
}

assertNoOpenAIBaseUrlOnVercel();

// Nobody may frame beCook (clickjacking on «Eliminar mi cuenta»), content types are never guessed and
// other sites only see the origin. The CSP has no script-src on purpose: Next's inline scripts and
// Google's sign-in need nonces and a list of hosts first.
export const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
