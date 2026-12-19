import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import fs from "fs";
import path from "path";

// When a custom domain CNAME is present (e.g. datafolio.me), basePath is empty (root path).
// When deploying to standard GitHub Pages without a custom domain (e.g. username.github.io/workfolio),
// NEXT_PUBLIC_BASE_PATH is used.
const hasCustomDomain = fs.existsSync(path.join(process.cwd(), "public", "CNAME"));

const rawBasePath = hasCustomDomain
  ? ""
  : (process.env.NEXT_PUBLIC_BASE_PATH || "");

const basePath =
  rawBasePath && rawBasePath !== "/"
    ? (rawBasePath.startsWith("/") ? rawBasePath : `/${rawBasePath}`).replace(/\/$/, "")
    : undefined;

const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  output: process.env.NODE_ENV === "development" ? undefined : "export",
  basePath: basePath,
  assetPrefix: basePath,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath || "",
    // Used by the footer's "Last updated" relative time; fixed when the site is built.
    NEXT_PUBLIC_BUILD_TIME: new Date().toISOString(),
  },
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
};

// Posts in src/content/writing are MDX. Plugins are named by string so Turbopack can load them.
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-gfm"],
    rehypePlugins: [
      "rehype-slug",
      ["rehype-pretty-code", { theme: { light: "github-light", dark: "github-dark-dimmed" }, keepBackground: false }],
    ],
  },
});

export default withMDX(nextConfig);

