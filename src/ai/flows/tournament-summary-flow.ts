'use server';
/**
 * @fileOverview AI flow to generate an official tournament summary.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TournamentSummaryInputSchema = z.object({
  standings: z.array(z.object({
    name: z.string(),
    points: z.number(),
    wins: z.number(),
    losses: z.number(),
    draws: z.number(),
    rank: z.number(),
  })).describe('The current tournament standings data.'),
});
export type TournamentSummaryInput = z.infer<typeof TournamentSummaryInputSchema>;

const TournamentSummaryOutputSchema = z.object({
  summary: z.string().describe('A professional, broadcast-style summary of the tournament standings.'),
  topPerformerNote: z.string().describe('A special highlight for the rank 1 team.'),
});
export type TournamentSummaryOutput = z.infer<typeof TournamentSummaryOutputSchema>;

const summaryPrompt = ai.definePrompt({
  name: 'tournamentSummaryPrompt',
  input: { schema: TournamentSummaryInputSchema },
  output: { schema: TournamentSummaryOutputSchema },
  prompt: `You are a professional sports analyst for ArenaLeader. 
  
Review the following tournament standings and provide a compelling, professional summary of the current rankings.
Highlight the leaders, mention the competition intensity, and provide a special "Top Performer" note for the team at Rank 1.

Standings:
{{#each standings}}
Rank {{rank}}: {{name}} - {{points}}pts (W:{{wins}} L:{{losses}} D:{{draws}})
{{/each}}

Format your response as a professional official report summary.`,
});

export async function generateTournamentSummary(input: TournamentSummaryInput): Promise<TournamentSummaryOutput> {
  const { output } = await summaryPrompt(input);
  if (!output) throw new Error("Failed to generate summary");
  return output;
}
