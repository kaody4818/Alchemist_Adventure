import { openai } from '@ai-sdk/openai';
import { generateObject } from 'ai';
import { z } from 'zod';

// Force dynamic interactions
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const { situation, card, playerStats, language, rollValue } = await req.json();

    // Default roll if missing (compatibility)
    const roll = rollValue || Math.floor(Math.random() * 20) + 1;

    const result = await generateObject({
      model: openai('gpt-4o'),
      schema: z.object({
        success: z.boolean(),
        narrative: z.string().describe('A detailed paragraph (4-6 sentences) describing the action and outcome. Focus on sensory details and atmosphere.'),
        fateResult: z.enum(['miracle', 'clean', 'struggle', 'graceful', 'lucky', 'disaster']).describe('The thematic outcome of the dice roll'),
        breakdown: z.object({
          roll: z.literal(roll),
          primaryStat: z.object({
            name: z.string().describe('The PRIMARY stat used (e.g., strength for lifting)'),
            value: z.number()
          }),
          secondaryStat: z.object({
            name: z.string().describe('The SECONDARY stat used for synergy (e.g., dexterity for grip, intelligence for leverage).'),
            value: z.number()
          }).nullable().describe('Set to null if no secondary stat is used.'),
          bonus: z.number().describe('Creativity/Logic bonus (-5 to +5)'),
          difficulty: z.number().describe('Target Difficulty (DC)'),
          skillScore: z.number().describe('Primary + (Secondary/2) + Bonus')
        }),
        statChanges: z.object({
          strength: z.number(),
          dexterity: z.number(),
          intelligence: z.number(),
          intuition: z.number(),
          charm: z.number(),
          luck: z.number(),
        }).describe('Resulting permanent stat changes (rare)'),
        hpChange: z.number(),
        xpGained: z.object({
          strength: z.number(),
          dexterity: z.number(),
          intelligence: z.number(),
          intuition: z.number(),
          charm: z.number(),
          luck: z.number(),
        }).describe('XP gained for each stat. Set to 0 if no XP is gained for that stat. Usually only one stat gets +1.'),
      }),
      prompt: `
        Game Master Mode: "Skill vs Fate" System with Hybrid Synergy.

        Situation: ${situation.description} (Base Difficulty: ${situation.difficulty || 10})
        Player Identity: Player (Stats: ${JSON.stringify(playerStats)})
        Action: User utilizes the resource/element "${card.name}" (${card.description})
        Fate Roll (D20): ${roll}

        **Core Rule 1: SKILL CHECK (Success/Failure)**
        - **Primary Stat**: The main attribute for the action (Count 100%).
        - **Secondary Stat (Hybrid Synergy)**: An optional supporting attribute (Count 50%).
          - e.g., "Aiming a bow" -> Dex (Primary) + Int (Secondary/Wind calculation).
          - e.g., "Smashing a door" -> Str (Primary) + Dex (Secondary/Hitting weak spot).
        - **Logic Bonus**: -5 to +5 based on element interactions (Water vs Fire = +5).
        
        **Formula**: 
        \`Skill Score = PrimaryStat + (SecondaryStat / 2) + LogicBonus\`
        *(Round down for Secondary Stat)*

        - **Outcome**: If Skill Score >= DC, then SUCCESS. Otherwise FAILURE.
        - *Note: The D20 Roll does NOT affect Success/Failure! Only Skill does.*

        **Core Rule 2: FATE (Consequences)**
        - The D20 Roll determines the *consequence* or side-effects.
        (Same fate table as before: Miracle, Clean, Struggle, Disaster...)

        **Task:**
        1. Determine Primary Stat, Secondary Stat (if any), and Logic Bonus.
        2. Calculate Skill Score vs DC to find initial Success/Fail.
        3. Apply Fate Rule based on Roll (${roll}) to determine final Narrative, HP Change, and 'fateResult'.
        
        **Narrative Instructions:**
        - **Length**: Write a rich, immersive paragraph (4-6 sentences).
        - **Style**: Dramatic, sensory, and "resource-focused".
        - Describe how the Primary and Secondary stats combined to perform the action.
        - Explain the outcome based on both Skill (competence) and Fate (luck).

        Language: ${language || 'en'}
      `,
    });

    let data = result.object;

    // --- SANITY CHECK & CORRECTION ---
    // 1. Calculate Skill Score with Hybrid Synergy
    const primaryVal = data.breakdown.primaryStat.value;
    const secondaryVal = data.breakdown.secondaryStat ? Math.floor(data.breakdown.secondaryStat.value / 2) : 0;
    const calculatedSkill = primaryVal + secondaryVal + data.breakdown.bonus;

    data.breakdown.skillScore = calculatedSkill; // Enforce math

    // 2. Enforce Skill vs DC Rule for Success
    // EXCEPTION: Natural 1 (Disaster) creates Failure regardless of Skill.
    // EXCEPTION: Natural 20 (Miracle) on Failure is just Lucky Escape (still Failure bool, but no penalty).

    // We trust the AI's 'success' mostly, but we verify against the rule logic.
    // If Logic says Success but AI says Fail (or vice versa), we trust the Logic unless it's a nat 1.

    const logicSuccess = calculatedSkill >= data.breakdown.difficulty;

    if (roll === 1) {
      data.success = false; // Disaster always fails
    } else if (logicSuccess && !data.success) {
      // AI said fail, but Math says success. Trust Math.
      console.log("Correction: Math says Success (Skill >= DC), auto-correcting to Success.");
      data.success = true;
    } else if (!logicSuccess && data.success) {
      // AI said success, but Math says fail. Trust Math.
      console.log("Correction: Math says Fail (Skill < DC), auto-correcting to Fail.");
      data.success = false;
    }
    // ---------------------------------

    return Response.json(data);
  } catch (error: any) {
    console.error('AI Resolution Error:', error);
    return Response.json({ error: `Failed to resolve: ${error.message}` }, { status: 500 });
  }
}
