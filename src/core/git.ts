// Compatibility for pi-helper-core 0.1.5. Keep the fallback in sync with core/src/core/git.ts.
import * as core from 'pi-helper-core';
import { runCommand } from 'pi-helper-core';

export type GitChanges =
  | { ok: true; paths: string[] }
  | { ok: false; reason: 'failed' | 'cancelled' | 'timed_out' | 'truncated' };

/** Collects staged, working-tree, and untracked paths relative to cwd. */
async function collectWithReleasedCore(cwd: string, signal?: AbortSignal): Promise<GitChanges> {
  if (signal?.aborted) return { ok: false, reason: 'cancelled' };
  const options = { cwd, signal, timeoutMs: 10_000, maxBytes: 256 * 1024 };
  try {
    const [status, prefix] = await Promise.all([
      runCommand(
        'git',
        [
          '--no-optional-locks',
          'status',
          '--porcelain=v1',
          '-z',
          '--untracked-files=all',
          '--no-renames',
          '--',
          '.',
        ],
        options,
      ),
      runCommand('git', ['rev-parse', '--show-prefix'], options),
    ]);
    const results = [status, prefix];
    if (results.some((result) => result.cancelled)) return { ok: false, reason: 'cancelled' };
    if (results.some((result) => result.timedOut)) return { ok: false, reason: 'timed_out' };
    if (results.some((result) => result.truncated || result.stdioHeldOpen)) {
      return { ok: false, reason: 'truncated' };
    }
    if (results.some((result) => result.code !== 0)) return { ok: false, reason: 'failed' };
    if (!prefix.stdout.endsWith('\n') || (status.stdout && !status.stdout.endsWith('\0'))) {
      return { ok: false, reason: 'failed' };
    }

    const directory = prefix.stdout.slice(0, -1);
    const paths = new Set<string>();
    for (const entry of status.stdout.split('\0').slice(0, -1)) {
      const path = entry.slice(3);
      if (entry[2] !== ' ' || !path.startsWith(directory) || path.length === directory.length) {
        return { ok: false, reason: 'failed' };
      }
      paths.add(path.slice(directory.length));
    }
    return { ok: true, paths: [...paths] };
  } catch {
    return { ok: false, reason: 'failed' };
  }
}

const installedCore = core as typeof core & { collectGitChanges?: typeof collectWithReleasedCore };
export const collectGitChanges = installedCore.collectGitChanges ?? collectWithReleasedCore;
