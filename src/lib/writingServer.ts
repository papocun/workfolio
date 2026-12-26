import fs from 'fs';
import path from 'path';

const CONTENT_DIR = path.join(process.cwd(), 'src', 'content', 'writing');
const WORDS_PER_MINUTE = 220;

/** Minutes to read a post, from its .mdx source. Runs at build time. */
export function readingMinutes(slug: string): number {
  try {
    const own = path.join(CONTENT_DIR, `${slug}.mdx`);
    const file = fs.existsSync(own) ? own : path.join(CONTENT_DIR, '..', 'private', `${slug}.mdx`);
    const source = fs.readFileSync(file, 'utf8');
    const text = source
      .replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ') // MDX comments
      .replace(/<[^>]+>/g, ' ') // JSX tags
      .replace(/[#>*_`|[\]()!-]/g, ' ');
    const words = text.split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
  } catch {
    return 1;
  }
}
