import { apiClient, claudeRateLimiter } from './client'
import type { ClaudeRequest, ClaudeResponse } from '../../types'
import {
  MARKET_EXPANDER_PROMPT,
  PAIN_POINT_PROMPT,
  BUSINESS_IDEA_PROMPT,
  LANDING_PAGE_PROMPT,
  INTERVIEW_SCRIPT_PROMPT,
  INTERVIEW_SUMMARY_PROMPT,
  FIRST_VERSION_PROMPT,
} from '../../lib/prompts'

export interface InterviewScriptInput {
  market: string
  idea: string
  painPoints: string
}

export interface InterviewSummaryInput {
  idea: string
  notes: string
}

export interface FirstVersionInput {
  idea: string
  painPoints: string
  interviewSummary: string
  testResults: string
}

const orNone = (text: string) => text.trim() || 'None yet.'

class ClaudeService {
  async sendMessage(request: ClaudeRequest): Promise<ClaudeResponse> {
    return claudeRateLimiter.throttle(async () => {
      try {
        // Call backend proxy instead of direct API
        const response = await apiClient.post<ClaudeResponse>('/claude/messages', {
          systemPrompt: request.systemPrompt,
          userMessage: request.userMessage,
          maxTokens: request.maxTokens ?? 16000,
          cache: request.cache ?? true,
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

  // Journey helpers. These carry the user's own notes, so they skip the server cache.

  async generateInterviewScript({ market, idea, painPoints }: InterviewScriptInput): Promise<string> {
    const response = await this.sendMessage({
      systemPrompt: INTERVIEW_SCRIPT_PROMPT,
      userMessage: `Market:\n${orNone(market)}\n\nIdea:\n${idea}\n\nProblems found in research:\n${orNone(painPoints)}`,
      maxTokens: 8000,
      cache: false,
    })
    return response.text
  }

  async summariseInterviews({ idea, notes }: InterviewSummaryInput): Promise<string> {
    const response = await this.sendMessage({
      systemPrompt: INTERVIEW_SUMMARY_PROMPT,
      userMessage: `Idea:\n${idea}\n\nConversation notes:\n${notes}`,
      maxTokens: 8000,
      cache: false,
    })
    return response.text
  }

  async generateFirstVersionPlan({ idea, painPoints, interviewSummary, testResults }: FirstVersionInput): Promise<string> {
    const response = await this.sendMessage({
      systemPrompt: FIRST_VERSION_PROMPT,
      userMessage: `Idea:\n${idea}\n\nProblems found in research:\n${orNone(painPoints)}\n\nWhat customers said:\n${orNone(interviewSummary)}\n\nDemand test results:\n${orNone(testResults)}`,
      maxTokens: 8000,
      cache: false,
    })
    return response.text
  }
}

export const claudeService = new ClaudeService()
