/**
 * /faq — privacy, why-not-prompting, honest status.
 *
 * Copy sourced from docs-site/docs/{faq,why-idiomark}.md and the format
 * repo README (2026-12-02 clone). No model names: the docs compatibility
 * table is stale — the bot says model-agnostic, full stop.
 */
import type { SlashCommand } from './types';
import { WAX_RED } from './idiomark';

const faq: SlashCommand = {
	name: 'faq',
	description: 'FAQ — privacy, prompting, honest status',
	response: {
		type: 4,
		data: {
			embeds: [
				{
					title: 'FAQ',
					color: WAX_RED,
					fields: [
						{
							name: 'Privacy — where does my data go?',
							value:
								'Nowhere you don\'t specify. Extraction runs locally from text samples you provide; raw source text is not stored. Delete everything with `rm -rf ~/.idiomark/` and remove the `.idiomark` file itself. Treat a shared `.idiomark` file like a public social profile — anyone holding it can generate in your voice.',
						},
						{
							name: 'Why not prompt engineering?',
							value:
								'Prompts are manual, rewritten per task, and provider-specific. A profile is structured data: extracted once, quantified, model-agnostic — one file, many systems.',
						},
						{
							name: 'Status',
							value:
								'Pre-1.0, stated plainly: active development, breaking changes possible before 1.0. Spec v1 core is stable; v2 dimensions ship experimentally.',
						},
						{
							name: 'Languages',
							value:
								'English-first. Spec v1 targets English content; non-English extraction may work but confidence scores drop.',
						},
						{
							name: 'Which models work?',
							value:
								'Model-agnostic. Anything that accepts a system prompt or context. Tested across major cloud and local models.',
						},
					],
				},
			],
		},
	},
};

export default faq;
