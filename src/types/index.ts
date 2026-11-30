// Core types for Goldmine

export interface MarketMetadata {
  searchVolumeTier: 'low' | 'medium' | 'high'
  competition: 'low' | 'medium' | 'high'
  trending?: boolean
  keywords?: string[]
}

export interface Market {
  id: string
  name: string
  level: 0 | 1 | 2 | 3 // Core, Category, Niche, Sub-niche
  color?: string
  icon?: string
  metadata?: MarketMetadata
  children?: Market[]
}

export interface MarketData {
  markets: Market[]
}

export interface ClaudeRequest {
  systemPrompt: string
  userMessage: string
  maxTokens?: number
  // false skips the server's response cache (used for anything with personal notes)
  cache?: boolean
}

export interface ClaudeResponse {
  text: string
  usage?: {
    inputTokens: number
    outputTokens: number
  }
}
