---
"@platforma-open/milaboratories.sequence-embeddings": patch
"@platforma-open/milaboratories.sequence-embeddings.workflow": patch
"@platforma-open/milaboratories.sequence-embeddings.model": patch
"@platforma-open/milaboratories.sequence-embeddings.ui": patch
"@platforma-open/milaboratories.sequence-embeddings.kind": patch
---

CPU embedding now sizes memory by model and core count, including manual CPU settings. The source table and run report scale with input size. On supported queues, CPU embedding and reporting can retry twice after an out-of-memory failure, doubling memory each time.
