import type { NextConfig } from "next";

// GitHub Pages serves project sites from /<repository-name> rather than /.
// The workflow provides GITHUB_REPOSITORY=owner/repository at build time.
const repository = process.env.GITHUB_REPOSITORY?.split("/")[1];
const isGitHubActions = process.env.GITHUB_ACTIONS === "true";
const isUserOrOrganizationSite = Boolean(repository?.endsWith(".github.io"));
const basePath =
  isGitHubActions && repository && !isUserOrOrganizationSite
    ? `/${repository}`
    : "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  ...(basePath ? { basePath } : {}),
};

export default nextConfig;
