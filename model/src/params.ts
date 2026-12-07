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
 * Everything else — the seed guard, the resource overrides, the input's label — is not in the
 * params and is kept.
 */
export function applyParams(data: BlockData, params: BlockParams): BlockData {
  return {
    ...data,
    inputAnchor: params.inputAnchor,
    filterRef: params.filterRef,
    embedding: params.embedding ?? {},
  };
}
