import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Claude Codeへの指示はCLAUDE.mdだけに置く。AGENTS.mdが自動で作られるのを止める。
  agentRules: false,
  experimental: { agentUpgrade: false },
}

export default nextConfig
