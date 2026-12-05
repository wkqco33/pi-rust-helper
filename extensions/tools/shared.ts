import type { ExtensionAPI, ExtensionContext } from '@earendil-works/pi-coding-agent';
import { stat } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import { messageOf, readTextIfExists, toolText } from 'pi-helper-core';
import { findProjectRoot } from '../../src/rust/metadata.ts';

export type Pi = ExtensionAPI;
export type Ctx = ExtensionContext;

export { messageOf, readTextIfExists, toolText as text };

export async function isDirectory(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isDirectory();
  } catch {
    return false;
  }
}

export interface LocatedProject {
  root?: string;
  manifest?: string;
  error?: string;
}

/**
 * Accept a project directory, a `Cargo.toml` path, or nothing (the current
 * directory). Never assume the caller passed a directory.
 */
export async function resolveProject(cwd: string, requested?: string): Promise<LocatedProject> {
  if (!requested) {
    const root = await findProjectRoot(cwd);
    return root ? { root, manifest: `${root}/Cargo.toml` } : { root: cwd };
  }
  const candidate = resolve(cwd, requested);
  if (basename(candidate) === 'Cargo.toml') {
    if ((await readTextIfExists(candidate)) === undefined) {
      return { error: `No Cargo.toml exists at ${candidate}.` };
    }
    return { root: dirname(candidate), manifest: candidate };
  }
  if (await isDirectory(candidate)) {
    const root = (await findProjectRoot(candidate)) ?? candidate;
    return { root, manifest: `${root}/Cargo.toml` };
  }
  return {
    error: `No Rust project was found at ${candidate}. Pass a directory or a Cargo.toml path.`,
  };
}

export function posix(path: string): string {
  return path.replace(/\\/g, '/');
}
