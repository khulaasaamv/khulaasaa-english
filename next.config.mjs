const nextConfig = {
  assetPrefix:
    process.env.VERCEL_ENV === "production"
      ? "https://khulaasaa-english.vercel.app"
      : undefined,
};

export default nextConfig;
