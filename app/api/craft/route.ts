import { openai } from '@ai-sdk/openai';
import { generateObject } from 'ai';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
    try {
        const { cardA, cardB, language } = await req.json();

        const result = await generateObject({
            model: openai('gpt-4o'),
            schema: z.object({
                name: z.string(),
                type: z.enum(['element', 'item', 'action', 'special']),
                emoji: z.string().describe('A single clear unicode emoji'),
                description: z.string(),
                keywords: z.array(z.string()),
            }),
            prompt: `
        Combine these two cards to make a new one:
        1. ${cardA.name} (${cardA.description})
        2. ${cardB.name} (${cardB.description})

        Create a creative result using logic similar to "Infinite Craft".
        - PRIORITIZE existing, real-world words for the name (in the target Language).
        - STRICTLY use existing dictionary words.
        - Forbidden: "Lava-Golem", "Fire-Sword". Allowed: "Obsidian", "Brand".
        - If the combination is abstract, prioritize the metaphorical result.
        - Avoid made-up fantasy compound words unless absolutely necessary.
        - Combine concepts abstractly.
        - Examples:
          - Fire + Water = Steam
          - Water + Earth = Mud
          - Planet + Life = Earth
          - Engine + Steam = Train
          - Vampire + Sun = Dust
        - Be witty and creative.
        
        - The emoji must be valid unicode.

        Language: ${language || 'en'}
        IMPORTANT: If Language is 'ko', generate the 'name' and 'description' COMPLETELY in Korean.
      `,
        });

        return Response.json({
            ...result.object,
            id: `crafted-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        });
    } catch (error) {
        console.error('AI Crafting Error:', error);
        return Response.json({ error: 'Failed to craft card' }, { status: 500 });
    }
}
