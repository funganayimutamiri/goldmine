// Fixed templates used when AI drafting is switched off. Plain text, no AI involved.

function firstLine(text: string): string {
  return text.trim().split('\n')[0]?.trim() ?? ''
}

// The first few problem lines from pain-point notes, without bullets or heading marks
export function topProblems(painPoints: string, limit = 5): string[] {
  return painPoints
    .split('\n')
    .map((line) => line.replace(/^[\s#>*\-•\d.)]+/, '').trim())
    .filter((line) => line.length > 0)
    .slice(0, limit)
}

export function conversationGuide(market: string, idea: string): string {
  return `Conversation guide: ${firstLine(idea) || 'your idea'}
Who it's for: ${market.trim() || 'the people you want to help'}

WHO TO TALK TO
- People who have this problem now, not friends being kind
- Aim for 5 to 10 conversations of about 15 minutes
- Ask people you know for introductions, try local groups, and only post in online communities whose rules allow it

HOW TO OPEN
"I'm looking into how people deal with this. I'm not selling anything. Could I ask you about the last time it came up?"

QUESTIONS
1. Tell me about the last time this happened. What were you doing?
2. What made it difficult?
3. What did you do about it?
4. What have you tried before? What did you like or dislike about it?
5. How much time or money does it cost you in a typical week or month?
6. What do you use today, and what do you pay for it?
7. If you could change one thing about how you deal with it, what would it be?
8. Is there anyone else I should talk to about this?

WHAT TO LISTEN FOR
Strong signals: money or time already spent, workarounds, frustration, asking how to get a solution
Weak signals: compliments, "I would use that", polite agreement

TAKING NOTES
Straight after each conversation, write down the situation, the problem, what they tried, any figures and memorable phrases. Use "Person 1", "Person 2" and so on: no names or contact details.`
}

export const TAKEAWAYS_PLACEHOLDER = `Strong signals (time or money already spent, workarounds, asks to buy):

Weak signals (compliments, "I would use that"):

Problems that came up more than once:

Verdict (keep going, adjust or stop) and why:`

export function landingPageOutline(market: string, idea: string, painPoints: string): string {
  const problems = topProblems(painPoints)
  const problemLines = problems.length > 0 ? problems.map((p) => `- ${p}`).join('\n') : '- (add the problems you found)'
  return `Build a simple one-page website for this idea: ${firstLine(idea) || '(describe your idea)'}

Who it's for: ${market.trim() || '(who the page is for)'}

Problems it solves, from my research:
${problemLines}

Sections, in this order:
1. A headline that names the problem in plain words, a one-line promise, and a sign-up button
2. The problem today: three short points about what people struggle with
3. Life once it's solved: three short points about what gets better
4. How it works: three simple steps
5. A sign-up form (email only) with a short line on what people will get

Style: clean, mobile-friendly and trustworthy. Repeat the sign-up button further down the page.`
}

export const FIRST_VERSION_TEMPLATE = `WHAT I'LL OFFER FIRST (by hand or as a service if possible)
-

LEAVE OUT FOR NOW
-

ROUGH START-UP COSTS (estimates)
-

STARTING PRICE, AND WHY
-

HOW I'LL FIND THE FIRST 10 CUSTOMERS
1.

MAIN RISKS, AND HOW I'LL CHECK THEM EARLY
- `
