// Saves the public repo list the archive falls back to when GitHub's rate limit runs out.
import { writeFileSync } from 'node:fs';
const user = process.argv[2] ?? 'prajwal0150';
const r = await fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`);
if (!r.ok) throw new Error(`GitHub ${r.status}`);
const keep = ['name', 'description', 'language', 'html_url', 'homepage', 'pushed_at', 'stargazers_count', 'fork'];
const repos = (await r.json()).map((x) => Object.fromEntries(keep.map((k) => [k, x[k]])));
writeFileSync(new URL('../public/data/github.json', import.meta.url), JSON.stringify(repos));
console.log(`snapshot: ${repos.length} repos`);
