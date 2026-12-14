---
"@platforma-open/milaboratories.sequence-embeddings": patch
"@platforma-open/milaboratories.sequence-embeddings.workflow": patch
"@platforma-open/milaboratories.sequence-embeddings.model": patch
"@platforma-open/milaboratories.sequence-embeddings.ui": patch
"@platforma-open/milaboratories.sequence-embeddings.kind": patch
---

- Embedding on CPU with ESM-2 (150M, 650M) or CurrAb, the run report and the source table request memory that fits the model and the input size, so large datasets and higher core counts no longer run out of memory
- A step that runs out of memory now retries up to twice, each time with double the memory
- Small bug fixes and improvements
