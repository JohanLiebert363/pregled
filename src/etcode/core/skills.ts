export interface Skill {
  name: string;
  description: string;
  prompt: string;
  /** Attach what changed: the unsent changes, or else how the branch differs from the default branch. */
  needsDiff?: boolean;
}

export const SKILLS: Skill[] = [
  {
    name: 'review',
    description: 'Review your changes without editing',
    needsDiff: true,
    prompt:
      'Review the changes attached below. Look for bugs, risky changes, missing error handling, missing tests and unclear names. ' +
      'Be specific: give the file and what to change. Do not edit any files. $ARGS',
  },
  {
    name: 'explain',
    description: 'Explain the project, a file or a function',
    prompt:
      'Explain $ARGS in plain language. If I gave no target, explain what this project does and how it is organized: ' +
      'list the files and read the important ones first. Do not edit any files.',
  },
  {
    name: 'fix',
    description: 'Find and fix a problem',
    prompt:
      'Find and fix this problem: $ARGS. Read the relevant files first and make the smallest change that fixes it. ' +
      'You cannot run the tests here, so tell me how to check the fix.',
  },
  {
    name: 'plan',
    description: 'Plan a task without changing anything',
    prompt:
      'Make a step-by-step plan for: $ARGS. Read whatever files you need first. List the files you would change and why, ' +
      'and the risks. Do not edit any files.',
  },
  {
    name: 'init',
    description: 'Write an ETCODE.md for this project',
    prompt:
      'Look at this project and write an ETCODE.md file in its main folder with short instructions for an AI coding assistant: ' +
      'how to build and test it, the coding style, and files never to touch. Only write what you can see in the files. $ARGS',
  },
];

export function parseSlash(input: string): { skill: Skill; args: string } | null {
  const match = /^\/([a-z0-9_-]+)(?:\s+([\s\S]*))?$/i.exec(input.trim());
  const skill = match && SKILLS.find((item) => item.name === match[1].toLowerCase());
  return skill ? { skill, args: (match![2] ?? '').trim() } : null;
}

export function renderSkill(skill: Skill, args: string): string {
  return skill.prompt.replace('$ARGS', () => args || (skill.name === 'review' || skill.name === 'init' ? '' : '(nothing specific)')).trim();
}
