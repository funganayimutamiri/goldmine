// Generated business ideas are separate blocks of text divided by blank lines
export function splitIdeas(text: string): string[] {
  return text
    .split(/\n\n+/)
    .map((idea) => idea.trim())
    .filter(Boolean)
}
