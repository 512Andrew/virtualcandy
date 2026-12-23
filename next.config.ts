import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  output: "export",
  // Use TypeScript's compiler API with webpack in restricted local build runners.
  ...(process.env.VC_BUILD_COMPAT === "true"
    ? { experimental: { useTypeScriptCli: false } }
    : {}),
};

export default nextConfig;
