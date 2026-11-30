import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // Old WordPress-era URLs used by the live site.
  async redirects() {
    return ["terms", "privacy", "cookies", "shipping", "research-use-policy"].flatMap((slug) => [
      { source: `/${slug}`, destination: `/legal/${slug}`, permanent: true },
      { source: `/${slug}/`, destination: `/legal/${slug}`, permanent: true },
    ])
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ]
  },
}

export default nextConfig
