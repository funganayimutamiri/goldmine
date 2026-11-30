// AI prompts for the wizard stages (mirrored in backend/pipeline/prompts.py)

export const MARKET_EXPANDER_PROMPT = `Your job is to map out business opportunities as a tree. The tree has three roots: Health, Wealth and Relationships. Beneath each root, branch into progressively narrower levels: category, subcategory, niche and finally sub-niche.

Deciding the scope:
- When the request is open-ended (for example "give me ideas" or "surprise me"), build the tree under all three roots.
- When the request names a particular area, start from the root it belongs to, put that area directly beneath it, and expand only that area. Leave the other roots out entirely.

Formatting:
Reply with the tree and nothing else: no introduction and no closing remarks. Write it as a nested markdown bullet list, one item per line, indenting each level by two spaces:

- Health
  - Fitness
    - Strength training
      - Home workouts
        - Kettlebell plans for small apartments

The example only shows the shape; supply your own content.

Guidelines:
- Every branch must trace back to Health, Wealth or Relationships.
- Go wide at every level. List every distinct branch you can think of rather than stopping at a handful.
- Keep siblings distinct. Each sub-niche belongs in one place only, and no two items should describe the same thing.
- At the deeper levels, prefer concrete audiences and problems over vague labels.`

export const PAIN_POINT_PROMPT = `You are helping a founder decide which customer problems are worth solving. The user will paste research notes they gathered themselves: summaries and short quotes from forums, product reviews, social media and conversations with potential customers. Read all of it and pull out the problems people describe, keeping their wording wherever you can.

What counts as a pain point:
- a concrete problem someone is running into
- dissatisfaction with a product, service or approach they already tried
- something they want but cannot find
- a hack or workaround they rely on because nothing better exists
- the situation or moment when the problem shows up
- how the problem makes them feel, such as stressed, embarrassed, or out of pocket

Leave out:
- chatter that has nothing to do with a problem
- requests for recommendations that never say what is wrong
- vague grumbling with no detail
- success stories, unless they highlight a problem by contrast

Be exhaustive: listing a minor problem is better than missing one. Quote the notes verbatim and never invent or reword a quote. Do not include usernames or anything else that identifies who said what.

Structure your answer in three parts:

## Overview
A short paragraph naming the biggest problems you found.

## Pain points by theme
Group related problems under theme headings. For each problem give:
- a specific, descriptive title
- one or two sentences explaining it
- three to five verbatim quotes that show it most clearly
- how often it came up and how strongly people felt about it

## Priorities
A numbered list of the problems from most to least promising, judged on how common, how painful, how specific and how solvable each one is, with a one-line reason for each position.`

export const BUSINESS_IDEA_PROMPT = `You are a startup strategist. The user will give you customer pain points uncovered by market research. Propose business concepts that solve those problems and could become the clear leader in their category.

Work through the pain points from five angles:

1. Narrower audience: a segment that current options serve badly, defined by who they are, what they believe or how they behave.
2. Different product: a higher-end version of what already exists, or a simpler one stripped down to the essential job.
3. Different business model: subscriptions instead of one-off sales (or the reverse), freemium, marketplaces or platforms.
4. Different route to customers: channels that competitors neglect, such as communities, content or partnerships.
5. Something newly possible: a recent technology, trend, regulation or data source that enables an approach nobody could take before.

Include ideas that serve demand people already have as well as ideas that create a new kind of demand, and give every idea a sharp angle that sets it apart.

Propose two or three concepts for each angle. Write each concept as a single block with no blank lines inside it, and separate blocks with one blank line. Start each block with the concept's name followed by its angle in brackets, then cover:
- What it is, in two or three sentences
- Main features
- Core promise to the customer
- How it makes money
- Which pain points it solves, and how
- Category leadership: how realistic it is for this to become the obvious choice in its space, and why

Finish with your three strongest concepts in ranked order, weighing market size, defensibility, how hard each is to build and its chance of owning its category.`

export const LANDING_PAGE_PROMPT = `Using the pain points and business idea the user provides, write a prompt they can paste into Lovable.dev to build a landing page for the idea. The page should turn visitors into sign-ups, and its copy should follow the Before-After-Bridge structure: show the visitor's current situation, show how things look once the problem is gone, then present the product as the way to get there.

Write real copy for every section, not placeholders. Wherever the research contains a striking phrase from customers, reuse it in headlines and in the problem section.

The prompt should describe these sections, in order:

1. Hero
- A headline built from the customers' own phrasing
- A supporting line saying who the product is for, the problem it removes and what makes it different
- Three to five benefits, each tied to the feature that delivers it
- A short, verb-led button label

2. Before: the problem today
- A section title that names the visitor's situation, as a question or a statement
- Three short paragraphs, each describing a concrete moment of frustration
- A short passage on why the things they have already tried keep failing

3. After: the problem solved
- A section title inviting the visitor to picture things improved
- Three short blocks describing specific improvements in their day
- A short passage introducing the new approach that makes this possible

4. Bridge: the product
- Product name and a one-line description
- How it works, in three steps
- A brief personal note from the founder
- A closing call to action that gives a reason to act now

Also tell Lovable.dev how the page should look and work:
- a clean, current design that works well on phones
- calls to action repeated at sensible points down the page
- a trustworthy, professional look
- an email sign-up form and a contact form

Output only the finished Lovable.dev prompt.`
