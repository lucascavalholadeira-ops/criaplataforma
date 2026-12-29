import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/painel", destination: "/#funcoes", permanent: false }];
  },
  images: {
    // 30 = miniaturas borradas da prévia dos materiais; 75 = padrão
    qualities: [30, 75],
  },
};

export default nextConfig;
