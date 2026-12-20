import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: { globalNotFound: true },
  trailingSlash: true,
  ...(process.env.NODE_ENV === "development" ? {
    // Keep API URLs exact for clients that reject redirects.
    skipTrailingSlashRedirect: true,
    async rewrites() {
      const upstream = process.env.HISTAE_API_DEV_UPSTREAM || "http://127.0.0.1:8080";
      return [
        {
          source: "/:lang(fr|en|es|it)/legal/:document/:version(ed-[a-f0-9]{40})/",
          destination: "/:lang/legal/:document/",
        },
        { source: "/api/public/legal", destination: upstream + "/api/public/legal" },
        ...["account", "privacy"].map(scope => ({
          source: '/api/web/' + scope + '/:path*',
          destination: upstream + '/api/web/' + scope + '/:path*',
        })),
      ];
    },
  } : { output: "export" }),
};

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

export default withNextIntl(nextConfig);
