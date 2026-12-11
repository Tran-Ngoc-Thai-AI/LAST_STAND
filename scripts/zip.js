// npm run zip (v4): gói deploy = HEAD + file VERSION (tag v* gần nhất, hoặc commit ngắn) để server biết mình là bản nào.
import { execFileSync } from 'node:child_process';
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const v = git('describe', '--tags', '--match', 'v*', '--always');
git('archive', '--format=zip', `--add-virtual-file=VERSION:${v}`, '-o', 'last-stand.zip', 'HEAD');
console.log(`last-stand.zip — VERSION ${v}`);
