import type { BlockParams } from "@platforma-open/milaboratories.sequence-embeddings.kind";
import type { BlockData } from "./types";

/**
 * Projects block data onto the kind's params, for exporting the project as a template — the
 * inverse of {@link applyParams}. Live state travels as-is: a half-picked selection is ordinary
 * state, and the kind's parser accepts it.
 */
export function templateParams(data: BlockData): BlockParams {
  return {
    inputAnchor: data.inputAnchor,
    filterRef: data.filterRef,
    embedding: data.embedding,
  };
}

/**
 * Puts params onto block data — the inverse of {@link templateParams}. A block created from
 * params gets them on top of its defaults; a block reconfigured by them gets them on top of its
 * current data.
 *
 * All three params are whole values with nothing inside them to keep: an absent `inputAnchor` or
 * `filterRef` unsets it, and an absent `embedding` is the blank selection the block starts with.
 * The resource overrides and the input's label are not in the params and are kept.
 *
 * The seed guard `embeddingInitializedForAnchor` is kept when the params bring the data's own
 * input and selection. Otherwise it is stamped for the params' input when they pick a sequence,
 * so the UI keeps their selection, and cleared when they do not, so the UI seeds its default.
 */
export function applyParams(data: BlockData, params: BlockParams): BlockData {
  const embedding = params.embedding ?? {};
  return {
    ...data,
    inputAnchor: params.inputAnchor,
    filterRef: params.filterRef,
    embedding,
    embeddingInitializedForAnchor: seedGuard(data, params.inputAnchor, embedding),
  };
}

function seedGuard(
  data: BlockData,
  inputAnchor: BlockParams["inputAnchor"],
  embedding: BlockData["embedding"],
): string | undefined {
  if (sameValue(inputAnchor, data.inputAnchor) && sameValue(embedding, data.embedding)) {
    return data.embeddingInitializedForAnchor;
  }
  // The same key the UI's seed watcher computes for the current input.
  if (inputAnchor !== undefined && embedding.scope !== undefined) {
    return JSON.stringify(inputAnchor);
  }
  return undefined;
}

/** Deep equality of JSON-like values; a key set to `undefined` counts as absent. */
function sameValue(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ra = a as Record<string, unknown>;
  const rb = b as Record<string, unknown>;
  const keys = new Set([...Object.keys(ra), ...Object.keys(rb)]);
  for (const key of keys) {
    if (!sameValue(ra[key], rb[key])) return false;
  }
  return true;
}
