import { apiClient, claudeRateLimiter } from './client'
import type { ClaudeRequest, ClaudeResponse } from '../../types'
import { MARKET_EXPANDER_PROMPT, PAIN_POINT_PROMPT, BUSINESS_IDEA_PROMPT, LANDING_PAGE_PROMPT } from '../../lib/prompts'

class ClaudeService {
  async sendMessage(request: ClaudeRequest): Promise<ClaudeResponse> {
    return claudeRateLimiter.throttle(async () => {
      try {
        // Call backend proxy instead of direct API
        const response = await apiClient.post<ClaudeResponse>('/claude/messages', {
          systemPrompt: request.systemPrompt,
          userMessage: request.userMessage,
          maxTokens: request.maxTokens ?? 16000,
        })

        return response.data
      } catch (error) {
        console.error('Claude API error:', error)
        throw new Error('Failed to process AI request. Please try again.', { cause: error })
      }
    })
  }

  async expandMarket(marketInput: string): Promise<string> {
    const response = await this.sendMessage({
      systemPrompt: MARKET_EXPANDER_PROMPT,
      userMessage: marketInput,
    })
    return response.text
  }

  async extractPainPoints(researchNotes: string): Promise<string> {
    const response = await this.sendMessage({
      systemPrompt: PAIN_POINT_PROMPT,
      userMessage: `Research notes:\n\n${researchNotes}`,
      maxTokens: 8000,
    })
    return response.text
  }

  async generateBusinessIdeas(painPoints: string): Promise<string> {
    const response = await this.sendMessage({
      systemPrompt: BUSINESS_IDEA_PROMPT,
      userMessage: `Pain points:\n\n${painPoints}`,
      maxTokens: 8000,
    })
    return response.text
  }

  async generateLandingPagePrompt(
    painPoints: string,
    businessIdea: string
  ): Promise<string> {
    const response = await this.sendMessage({
      systemPrompt: LANDING_PAGE_PROMPT,
      userMessage: `Pain Points:\n${painPoints}\n\nSelected Business Idea:\n${businessIdea}`,
      maxTokens: 8000,
    })
    return response.text
  }
}

export const claudeService = new ClaudeService()
