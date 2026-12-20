import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: { globalNotFound: true },
  output: "export",
  trailingSlash: true,
  ...(process.env.NODE_ENV === "development" ? {
    async rewrites() {
      const upstream = process.env.HISTAE_API_DEV_UPSTREAM || "http://127.0.0.1:8080";
      return [
        { source: "/api/public/legal", destination: upstream + "/api/public/legal" },
        ...["account", "privacy"].map(scope => ({
          source: '/api/web/' + scope + '/:path*',
          destination: upstream + '/api/web/' + scope + '/:path*',
        })),
      ];
    },
  } : {}),
};

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

export default withNextIntl(nextConfig);
