# @platforma-open/milaboratories.sequence-embeddings.ui

## 1.7.0

### Patch Changes

- 79848ae: Update the Platforma SDK to 1.97 (model, ui-vue, test), with the matching vue and helpers versions.
- Updated dependencies [e0c1451]
- Updated dependencies [79848ae]
  - @platforma-open/milaboratories.sequence-embeddings.model@1.7.0

## 1.6.0

### Minor Changes

- 9ce9100: Update the SDK and accept a subset filter (e.g. a Repertoire Labeling label or Lead Selection picks) with the input dataset. The dataset list is built with buildDatasetOptions (requireEnrichments: false). Only the subset's entities are embedded and counted in the run report. Outputs of a subset run carry pl7.app/inputSubset in their domain and a trace rooted in the subset, so their labels name it, and the subtitle names the subset. Unfiltered runs are unchanged.

### Patch Changes

- Updated dependencies [9ce9100]
  - @platforma-open/milaboratories.sequence-embeddings.model@1.6.0

## 1.5.0

### Minor Changes

- e7c0a24: - ESM-2 can now embed any amino-acid region the input exports, including frameworks (FR1–FR4), CDR1/CDR2 and custom regions. Each region gets its own output column.
  - The sequence dropdown lists the typical choices first. When the input exports framework, CDR1/CDR2 or custom regions, they follow in a separate "ESM-2 only" section, since only ESM-2 can embed them.
  - After an ESM-2 run, the run report adds "Too short" and "Min trained length" columns when any embedded sequence is shorter than 11 amino acids. ESM-2 was not trained on sequences that short, so their embeddings may be unreliable.
  - When the embedding step fails, the run report shows "Failed" in the "Successfully embedded" column instead of a count. Previously the counts, which are computed separately, made a failed run look successful.
  - The README and block description now cover the extra regions and their caveats with ESM-2.

### Patch Changes

- Updated dependencies [e7c0a24]
  - @platforma-open/milaboratories.sequence-embeddings.model@1.5.0

## 1.2.4

### Patch Changes

- Updated dependencies [c2fffd2]
- Updated dependencies [0a3a196]
  - @platforma-open/milaboratories.sequence-embeddings.model@1.2.4

## 1.2.3

### Patch Changes

- 7305e43: Recognize synthetic-repertoire-profiler variant sequences: the peptide-family sequence selector now also matches `pl7.app/sequence` columns with the `amplicon-sequence` feature (in addition to `peptide`), so profiler outputs become embeddable via the peptide scope.
- Updated dependencies [7305e43]
  - @platforma-open/milaboratories.sequence-embeddings.model@1.2.3

## 1.2.2

### Patch Changes

- ed3fcfb: Optimize embedding compute-resource requests via the fluent `exec.formula` API (workflow-tengo 6.7.x) and size the GPU batch from the allocated VRAM.

  - **Workflow** — the embedding exec now declares resources with `.resources({ onCPU | onGPU })` instead of a flat 16 CPU / 32 GiB / 16 GiB-VRAM request:
    - GPU path: host CPU/RAM cut to 2 cores / 8 GiB (single streaming process; the accelerator does the work, per-chunk CPU work is interleaved, and the heavy PColumn→TSV shaping is already upstream CPU execs), and VRAM is model-tiered — 6 GiB for the wider checkpoints (ESM-2 650M, CurrAb, PeptideCLM-2), 3 GiB otherwise. This fits the cheapest fractional-L4 tiers (gpu-3g `g6f.xlarge` / gpu-6g `g6f.2xlarge`) instead of forcing the 4×L40S `g6e.12xlarge` the old 16 CPU / 32 GiB / 16 GiB-VRAM request required.
    - CPU path: cores scale with the batch's token volume (`size("batch")`, 4–16) and RAM tracks the core count (2 GiB/core, 8–32 GiB), with a `.staticFallback` equal to the old fixed 16 / 32 GiB for backends that cannot evaluate resource formulas. Advanced-settings overrides still win per dimension.
    - The run-report counting pass now sizes its RAM from the source-TSV size (it full-loads the TSV), replacing the flat 4 GiB that could OOM on large inputs.
  - **Software** — on CUDA the per-forward token budget is now auto-sized from the allocated VRAM (`PLATFORMA_GPU_MEMORY`), mirroring how `--max-memory-gb` sizes the host-RAM path: a larger VRAM request yields larger batches (higher throughput), a smaller one stays safe. An explicit `--token-budget` still wins, and the halve-on-OOM retry remains the backstop.
  - **Model / UI** — the `mem` / `cpu` Advanced-Settings fields are now opt-in: a new block leaves them unset so the workflow's automatic sizing applies, and a user value overrides it per dimension. (Existing projects keep any value they already had.)

- Updated dependencies [ed3fcfb]
  - @platforma-open/milaboratories.sequence-embeddings.model@1.2.2

## 1.2.1

### Patch Changes

- 77355b2: Change to single model selection
- ee76c4a: Switch to single model selection
- Updated dependencies [77355b2]
- Updated dependencies [ee76c4a]
  - @platforma-open/milaboratories.sequence-embeddings.model@1.2.1

## 1.2.0

### Minor Changes

- 11d7d1f: Add new models

### Patch Changes

- Updated dependencies [11d7d1f]
  - @platforma-open/milaboratories.sequence-embeddings.model@1.2.0

## 1.1.1

### Patch Changes

- dd136a0: Migrate block onto the structurer (full SDK upgrade): block-tools 2.11.0, model/ui-vue/test 1.79.14, workflow-tengo 6.6.3. Adopts the canonical tool-managed layout (tsconfig, oxlint/oxfmt, turbo, block index, CI workflows, upgrade-sdk script).
- Updated dependencies [dd136a0]
  - @platforma-open/milaboratories.sequence-embeddings.model@1.1.1

## 1.1.0

### Minor Changes

- 04e9415: First release

### Patch Changes

- Updated dependencies [04e9415]
  - @platforma-open/milaboratories.sequence-embeddings.model@1.1.0
