import { useIsMutating, useMutation } from '@tanstack/react-query'
import {
  claudeService,
  type FirstVersionInput,
  type InterviewScriptInput,
  type InterviewSummaryInput,
} from '../services/api/claude.service'
import { useJourneyStore } from '../stores/journeyStore'
import { useToast } from '../stores/uiStore'

// Runs an AI call and saves the result, unless the journey was reset in the
// meantime. The awaited promise settles even if the stage unmounts, so the
// result is kept when the user moves on. Errors are already shown as toasts by
// the calling hook.
export async function runAndSave(call: () => Promise<string>, save: (text: string) => void) {
  const sessionId = useJourneyStore.getState().sessionId
  try {
    const text = await call()
    if (useJourneyStore.getState().sessionId === sessionId) save(text)
  } catch {
    // reported by the hook
  }
}

interface HelperCall<Input> {
  // The journey the request belongs to; results for a journey that has
  // since been reset are dropped
  sessionId: string
  input: Input
}

interface HelperConfig<Input> {
  key: string
  call: (input: Input) => Promise<string>
  save: (text: string) => void
  success: string
  failure: string
}

// Results are saved in the hook-level onSuccess so they still land if the
// user leaves the stage while the request is running.
function useJourneyHelper<Input>({ key, call, save, success, failure }: HelperConfig<Input>) {
  const toast = useToast()
  const mutationKey = ['journey-helper', key]
  const mutation = useMutation({
    mutationKey,
    mutationFn: ({ input }: HelperCall<Input>) => call(input),
    onSuccess: (text, { sessionId }) => {
      if (useJourneyStore.getState().sessionId !== sessionId) return
      save(text)
      toast.success(success)
    },
    onError: (error) => {
      toast.error(failure)
      console.error(error)
    },
  })
  // Also true when the request was started before the user navigated back here
  const isRunning = useIsMutating({ mutationKey }) > 0

  return {
    isRunning,
    run: (input: Input) => mutation.mutate({ sessionId: useJourneyStore.getState().sessionId, input }),
  }
}

export function useInterviewScript() {
  return useJourneyHelper<InterviewScriptInput>({
    key: 'interview-script',
    call: (input) => claudeService.generateInterviewScript(input),
    save: (text) => useJourneyStore.getState().setInterviewScript(text),
    success: 'Conversation guide ready',
    failure: "Couldn't write the conversation guide. Please try again.",
  })
}

export function useInterviewSummary() {
  return useJourneyHelper<InterviewSummaryInput>({
    key: 'interview-summary',
    call: (input) => claudeService.summariseInterviews(input),
    save: (text) => useJourneyStore.getState().setInterviewSummary(text),
    success: 'Summary ready',
    failure: "Couldn't summarise your notes. Please try again.",
  })
}

export function useFirstVersionPlan() {
  return useJourneyHelper<FirstVersionInput>({
    key: 'first-version',
    call: (input) => claudeService.generateFirstVersionPlan(input),
    save: (text) => useJourneyStore.getState().setFirstVersionPlan(text),
    success: 'First version plan ready',
    failure: "Couldn't draft the plan. Please try again.",
  })
}
