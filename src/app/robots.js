export default function robots() {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
    "https://aksimudah.vercel.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/campaigns"],
        disallow: [
          "/api/",
          "/dashboard",
          "/profile",
          "/memberships",
          "/qualification",
          "/login",
          "/register",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
