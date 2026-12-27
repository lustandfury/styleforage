import { forageKeys } from './forage';
import type { Store } from './storage';

/**
 * Deleting a client's data for good. /privacy says we delete it when someone asks, so a delete either works or says it
 * didn't: never swallow a failure, or a photo stays in storage with nothing left pointing to it.
 */

/**
 * Everything filed under a client's slug except the photos and `entries/`, the list of them. The slug comes from the
 * client's name, so anything left behind would turn up for the next client with the same name. If a function starts
 * storing something else by slug, add it here.
 */
export const clientKeys = (slug: string): string[] => [
  `links/${slug}`,
  `shopping/${slug}`,
  `tips/${slug}`,
  forageKeys.profile(slug),
  forageKeys.run(slug),
  forageKeys.candidates(slug),
];

/** Deletes each key and returns how many couldn't be deleted. One that's already gone counts as deleted, so it's safe to retry */
export async function deleteKeys(store: Store, keys: string[]): Promise<number> {
  const results = await Promise.allSettled(keys.map((key) => store.delete(key)));
  const failed = results.filter((r) => r.status === 'rejected');
  // The reasons only: keys carry the client's name
  failed.forEach((r) => console.error('Delete failed:', (r as PromiseRejectedResult).reason?.message));
  return failed.length;
}
