import { openai } from '@ai-sdk/openai';
import { generateObject } from 'ai';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
    try {
        const { previousNarrative, language, turnCount } = await req.json();

        const currentTurn = turnCount || 1;

        const result = await generateObject({
            model: openai('gpt-4o'),
            schema: z.object({
                description: z.string().describe('1-2 sentences describing the new situation or obstacle'),
                emoji: z.string().describe('A single unicode emoji representing the situation'),
                difficulty: z.number().min(1).max(20),
            }),
            prompt: `
        The player has just finished an action with this result: "${previousNarrative}".
        Current Turn: ${currentTurn}
        
        Generate the IMMEDIATE NEXT situation they encounter on their adventure.
        - Maintain thematic continuity (e.g. if they entered a cave, they are now inside).
        - Introduce a new obstacle, mystery, or character.
        - Keep it open-ended for the player to solve with tools/elements.
        
        **Difficulty Scaling (DC) for Skill System:**
        - **Success Formula:** Skill Score = Stat (1-10) + Logic Bonus (-5 to +5). 
        - Max possible score is around 15. Average is 5-7.
        - **Target DC Ranges:**
          - **Turns 1-3 (Early):** DC 4 - 6 (Manageable with base stats)
          - **Turns 4-7 (Mid):** DC 7 - 10 (Requires good stats + logic)
          - **Turns 8+ (Late):** DC 11 - 15 (Requires high stats + perfect logic)
        
        Language: ${language || 'en'}
        IMPORTANT: If Language is 'ko', generate the 'description' COMPLETELY in Korean.
      `,
        });

        return Response.json({
            ...result.object,
            id: `sit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        });
    } catch (error) {
        console.error('Situation Generation Error:', error);
        // Fallback?
        return Response.json({
            id: 'fallback',
            description: "You wander further into the unknown...",
            emoji: '👣',
            difficulty: 1
        });
    }
}
