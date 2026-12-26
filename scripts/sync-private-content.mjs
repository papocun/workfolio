// Writing posts whose source is not in this repo live in src/content/private
// (a separate private repo, ignored here). Without it the site builds with no
// such posts. Their images are copied to public/ so the build can serve them.
import fs from 'node:fs';

const dir = 'src/content/private';
const stubs = {
  'index.ts': "import type { WritingPost } from '@/data/writing';\n\nexport const PRIVATE_POSTS: WritingPost[] = [];\n",
  'loaders.ts': "import type { MDXContent } from 'mdx/types';\n\nexport const PRIVATE_LOADERS: Record<string, () => Promise<{ default: MDXContent }>> = {};\n",
};

fs.mkdirSync(dir, { recursive: true });
for (const [name, body] of Object.entries(stubs)) {
  if (!fs.existsSync(`${dir}/${name}`)) fs.writeFileSync(`${dir}/${name}`, body);
}

fs.rmSync('public/images/private', { recursive: true, force: true });
if (fs.existsSync(`${dir}/images`)) {
  fs.cpSync(`${dir}/images`, 'public/images/private', { recursive: true });
}
