import { useMutation } from '@tanstack/react-query'
import { claudeService } from '../services/api/claude.service'
import { useToast } from '../stores/uiStore'

export function useExpandMarket() {
  const toast = useToast()

  return useMutation({
    mutationFn: (marketInput: string) => claudeService.expandMarket(marketInput),
    onError: (error) => {
      toast.error('Failed to expand market. Please try again.')
      console.error(error)
    },
    onSuccess: () => {
      toast.success('Market expansion complete!')
    },
  })
}

export function useExtractPainPoints() {
  const toast = useToast()

  return useMutation({
    mutationFn: (researchNotes: string) => claudeService.extractPainPoints(researchNotes),
    onError: (error) => {
      toast.error('Failed to extract pain points. Please try again.')
      console.error(error)
    },
    onSuccess: () => {
      toast.success('Pain points extracted successfully!')
    },
  })
}

export function useGenerateBusinessIdeas() {
  const toast = useToast()

  return useMutation({
    mutationFn: (painPoints: string) => claudeService.generateBusinessIdeas(painPoints),
    onError: (error) => {
      toast.error('Failed to generate business ideas. Please try again.')
      console.error(error)
    },
    onSuccess: () => {
      toast.success('Business ideas generated!')
    },
  })
}

export function useGenerateLandingPage() {
  const toast = useToast()

  return useMutation({
    mutationFn: ({ painPoints, idea }: { painPoints: string; idea: string }) =>
      claudeService.generateLandingPagePrompt(painPoints, idea),
    onError: (error) => {
      toast.error('Failed to generate landing page prompt. Please try again.')
      console.error(error)
    },
    onSuccess: () => {
      toast.success('Landing page prompt ready!')
    },
  })
}
