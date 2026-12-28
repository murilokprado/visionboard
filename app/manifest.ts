import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vision Board 2027",
    short_name: "Vision Board",
    description: "Create your 2027 vision board: drag and drop photos, words, fonts and stickers.",
    start_url: "/",
    display: "standalone",
    background_color: "#e9e3d9",
    theme_color: "#faf7f2",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
