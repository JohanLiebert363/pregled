import type { ToolSpec } from './types.ts';

const text = (description?: string) => ({ type: 'string', ...(description ? { description } : {}) });
const tool = (name: string, description: string, properties: Record<string, unknown>, required: string[]): ToolSpec => ({
  name,
  description,
  parameters: { type: 'object', properties, required },
});

export const TOOLS: ToolSpec[] = [
  tool('list_files', 'List files and folders in the project. Use it first to learn the project layout.', {
    path: text("Folder to list, relative to the project. Default '.'"),
    max_depth: { type: 'integer', description: 'How many folder levels to show. Default 4.' },
  }, []),
  tool('read_file', 'Read a text file with line numbers. Always read a file before you edit it.', {
    path: text(),
    start_line: { type: 'integer', description: 'First line to show. Default 1.' },
    end_line: { type: 'integer', description: 'Last line to show. Default: end of file.' },
  }, ['path']),
  tool('search_files', 'Search file contents with a JavaScript regular expression. Returns path:line: text.', {
    pattern: text('Regular expression.'),
    path: text("Folder or file to search. Default '.'"),
    ignore_case: { type: 'boolean', description: 'Default true.' },
    file_glob: text("Only search file names matching this, like '*.py'."),
  }, ['pattern']),
  tool('write_file', 'Create a new file, or replace a whole file. For small changes to an existing file use edit_file instead. The user reviews the change before it is applied.', {
    path: text(),
    content: text('The complete new file content.'),
  }, ['path', 'content']),
  tool('edit_file', 'Change part of an existing file by replacing exact text. old_text must match the file exactly (including spaces and indentation) and appear only once, unless replace_all is true. The user reviews the change before it is applied.', {
    path: text(),
    old_text: text('Exact text to replace. Include enough surrounding lines to be unique.'),
    new_text: text('Replacement text. May be empty to delete old_text.'),
    replace_all: { type: 'boolean', description: 'Replace every match. Default false.' },
  }, ['path', 'old_text', 'new_text']),
  tool('delete_file', 'Delete one file. The user must approve it.', { path: text() }, ['path']),
];

export const CHANGE_TOOLS = new Set(['write_file', 'edit_file', 'delete_file']);
