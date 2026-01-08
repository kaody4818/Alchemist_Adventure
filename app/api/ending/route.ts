import { openai } from '@ai-sdk/openai';
import { generateObject } from 'ai';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
    try {
        const { playerStats, narrativeHistory, gameStatus, turnCount, language } = await req.json();

        const result = await generateObject({
            model: openai('gpt-4o'),
            schema: z.object({
                title: z.string().describe('A title for the ending (e.g. "The Tragic Hero" or "Master of Elements")'),
                epilogue: z.string().describe('A 3-4 sentence paragraph summarizing the player\'s journey and ultimate fate.'),
                score: z.number().describe('A calculated score based on stats and survival (0-1000)'),
            }),
            prompt: `
        The player has reached the end of the game with status: ${gameStatus}.
        
        Player Stats: ${JSON.stringify(playerStats)}
        Turn Count: ${turnCount}
        
        Narrative History (Key Events):
        ${narrativeHistory.join('\n')}
        
        Generate a thematic epilogue for this character.
        - If 'won', celebrate their achievements and describe what kind of legend they became based on their highest stats.
        - If 'lost', describe their tragic downfall but acknowledge their efforts.
        - The tone should be fantasy adventure style.

        Language: ${language || 'en'}
        IMPORTANT: If Language is 'ko', generate the 'title' and 'epilogue' COMPLETELY in Korean.
      `,
        });

        return Response.json(result.object);
    } catch (error) {
        console.error('Ending Generation Error:', error);
        return Response.json({
            title: "The End",
            epilogue: "Your journey has come to an end. The mists of time swallow your legend...",
            score: 0
        });
    }
}
