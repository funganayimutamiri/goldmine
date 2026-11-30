// Core types for Goldmine

import type { LucideIcon } from 'lucide-react'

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

export interface WizardStep {
  id: number
  name: string
  icon: LucideIcon
}

export interface ClaudeRequest {
  systemPrompt: string
  userMessage: string
  maxTokens?: number
}

export interface ClaudeResponse {
  text: string
  usage?: {
    inputTokens: number
    outputTokens: number
  }
}
