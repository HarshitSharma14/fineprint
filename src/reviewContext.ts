// One review store for the page, shared by the contract, the risk board and the chat's tools.
import { useSyncExternalStore } from 'react';
import { SAMPLES } from './data/contracts.ts';
import { parseContract } from './engine/clauses.ts';
import { ReviewStore } from './engine/store.ts';
import type { ReviewState } from './engine/store.ts';
import { reviewTools } from './engine/tools.ts';

const first = SAMPLES[0];
export const store = new ReviewStore(parseContract(first.text, first.title, first.reviewFor));
export const chatTools = reviewTools(store);

export function useReview(): ReviewState {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}
