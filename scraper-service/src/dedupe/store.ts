import { createHash } from 'crypto';
import { promises as fs, createWriteStream } from 'fs';
import { dirname, resolve } from 'path';

function ensureDirSync(path: string) {
  return fs.mkdir(path, { recursive: true }).catch(() => {});
}

export class DedupeStore {
  private seen = new Set<string>();
  private outPath: string;
  private stream?: ReturnType<typeof createWriteStream>;

  constructor(outPath = '.cache/seen.jsonl') {
    this.outPath = resolve(outPath);
  }

  async init(reset = false) {
    await ensureDirSync(dirname(this.outPath));
    if (reset) {
      try { await fs.unlink(this.outPath); } catch {}
      this.seen.clear();
    }
    try {
      const data = await fs.readFile(this.outPath, 'utf8');
      for (const line of data.split(/\r?\n/)) {
        if (!line.trim()) continue;
        const obj = JSON.parse(line);
        if (obj && obj.key) this.seen.add(obj.key);
      }
    } catch {}
    this.stream = createWriteStream(this.outPath, { flags: 'a' });
  }

  key(parts: string[]): string {
    const h = createHash('sha256');
    h.update(parts.join('|').toLowerCase());
    return h.digest('hex');
  }

  has(key: string): boolean {
    return this.seen.has(key);
  }

  add(key: string) {
    if (this.seen.has(key)) return;
    this.seen.add(key);
    this.stream?.write(JSON.stringify({ key }) + '\n');
  }
}


