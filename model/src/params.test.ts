import type { BlockParams } from "@platforma-open/milaboratories.sequence-embeddings.kind";
import type { PlRef, SUniversalPColumnId } from "@platforma-sdk/model";
import { describe, expect, test } from "vitest";
import { blockDataModel } from "./dataModel";
import { applyParams, templateParams } from "./params";
import type { BlockData, SelectedScope } from "./types";

const defaults = (): BlockData => blockDataModel.getDefaultData().data;

/** Params as the block receives them: they cross a JSON boundary, which drops undefined keys. */
const viaJson = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const ref = (blockId: string, name: string): PlRef => ({ __isRef: true, blockId, name });

const datasetA = ref("block-clonotyping-1", "clonotypes");
const datasetB = ref("block-clonotyping-2", "clonotypes");
const subset = ref("block-labeling-1", "label-binders");

function heavyCdr3(): SelectedScope {
  return {
    id: "cdr3-heavy",
    feature: "CDR3",
    chain: "A",
    columns: ['{"name":"pl7.app/vdj/sequence","chain":"A"}' as SUniversalPColumnId],
    label: "CDR3 aa Heavy",
    isHeavy: true,
    receptor: "IG",
  };
}

function pairedFv(): SelectedScope {
  return {
    id: "Fv",
    feature: "Fv",
    chain: "",
    columns: [
      '{"name":"pl7.app/vdj/sequence","chain":"A","feature":"VDJRegion"}' as SUniversalPColumnId,
      '{"name":"pl7.app/vdj/sequence","chain":"B","feature":"VDJRegion"}' as SUniversalPColumnId,
    ],
    label: "Paired Fv",
    isHeavy: false,
    receptor: "IG",
  };
}

function fr2Region(): SelectedScope {
  return {
    id: "fr2",
    feature: "region",
    chain: "A",
    columns: ['{"name":"pl7.app/vdj/sequence","feature":"FR2"}' as SUniversalPColumnId],
    label: "FR2 aa Heavy",
    isHeavy: true,
    receptor: "IG",
    region: "FR2",
  };
}

/** A block the user has configured and run: every field set, including those params never carry. */
function filled(): BlockData {
  return {
    inputAnchor: datasetA,
    filterRef: subset,
    embedding: { scope: pairedFv(), model: "esm2", fidelity: "high" },
    embeddingInitializedForAnchor: JSON.stringify(datasetA),
    mem: 32,
    cpu: 8,
    defaultBlockLabel: "Clonotyping / Binders",
  };
}

/** A block with an input but a selection only half picked. */
function halfPicked(): BlockData {
  return {
    inputAnchor: datasetB,
    embedding: { scope: heavyCdr3() },
    embeddingInitializedForAnchor: JSON.stringify(datasetB),
    defaultBlockLabel: "Clonotyping 2",
  };
}

const dataCases: [string, () => BlockData][] = [
  ["defaults", defaults],
  ["filled", filled],
  ["half picked", halfPicked],
];

const paramsCases: [string, BlockParams][] = [
  ["empty", {}],
  ["input only", { inputAnchor: datasetB }],
  ["input with subset", { inputAnchor: datasetA, filterRef: subset }],
  [
    "full selection",
    {
      inputAnchor: datasetB,
      filterRef: subset,
      embedding: { scope: heavyCdr3(), model: "h3berta" },
    },
  ],
  [
    "region scope with ESM-2",
    {
      inputAnchor: datasetA,
      embedding: { scope: fr2Region(), model: "esm2", fidelity: "standard" },
    },
  ],
  ["model only", { inputAnchor: datasetA, embedding: { model: "ablang2" } }],
];

describe("applyParams", () => {
  describe("law: templateParams(applyParams(d, p)) equals templateParams(applyParams(defaults, p))", () => {
    for (const [dataName, data] of dataCases) {
      for (const [paramsName, params] of paramsCases) {
        test(`${dataName} data, ${paramsName} params`, () => {
          const p = viaJson(params);
          expect(viaJson(templateParams(applyParams(data(), p)))).toStrictEqual(
            viaJson(templateParams(applyParams(defaults(), p))),
          );
        });
      }
    }
  });

  describe("law: applyParams(d, templateParams(d)) equals d", () => {
    for (const [dataName, data] of dataCases) {
      test(`${dataName} data`, () => {
        const d = data();
        expect(viaJson(applyParams(d, viaJson(templateParams(d))))).toStrictEqual(viaJson(d));
      });
    }
  });

  test("on defaults it gives what init gave for the same params, plus the seed guard", () => {
    // `init` used to take params: input and subset as given, the selection or a blank one.
    // It left the seed guard unset; now a picked sequence stamps it for the params' input.
    for (const [, params] of paramsCases) {
      const p = viaJson(params);
      expect(viaJson(applyParams(defaults(), p))).toStrictEqual(
        viaJson({
          inputAnchor: p.inputAnchor,
          filterRef: p.filterRef,
          embedding: p.embedding ?? {},
          embeddingInitializedForAnchor:
            p.inputAnchor && p.embedding?.scope ? JSON.stringify(p.inputAnchor) : undefined,
        }),
      );
    }
  });

  test("params are whole: absent fields are unset, not kept", () => {
    const result = applyParams(filled(), viaJson({ inputAnchor: datasetB }));
    expect(result.inputAnchor).toStrictEqual(datasetB);
    expect(result.filterRef).toBeUndefined();
    expect(result.embedding).toStrictEqual({});
  });

  test("the selection is replaced as a whole", () => {
    const result = applyParams(
      filled(),
      viaJson({ inputAnchor: datasetA, embedding: { model: "ablang2" } }),
    );
    expect(result.embedding).toStrictEqual({ model: "ablang2" });
  });

  test("what the params do not describe is kept", () => {
    const result = applyParams(
      filled(),
      viaJson({ inputAnchor: datasetB, embedding: { scope: heavyCdr3() } }),
    );
    expect(result.mem).toBe(32);
    expect(result.cpu).toBe(8);
    expect(result.defaultBlockLabel).toBe("Clonotyping / Binders");
  });
  describe("seed guard", () => {
    test("creation from params with a picked sequence stamps it for the params' input", () => {
      const p = viaJson<BlockParams>({
        inputAnchor: datasetB,
        filterRef: subset,
        embedding: { scope: heavyCdr3(), model: "h3berta" },
      });
      const result = applyParams(defaults(), p);
      expect(result.embeddingInitializedForAnchor).toBe(JSON.stringify(p.inputAnchor));
      expect(result.embedding).toStrictEqual(p.embedding);
    });

    test("params with a new input and a blank selection clear it", () => {
      const result = applyParams(filled(), viaJson({ inputAnchor: datasetB }));
      expect(result.embeddingInitializedForAnchor).toBeUndefined();
    });

    test("params with a new input and no sequence picked clear it", () => {
      const result = applyParams(
        filled(),
        viaJson({ inputAnchor: datasetB, embedding: { model: "ablang2" } }),
      );
      expect(result.embeddingInitializedForAnchor).toBeUndefined();
    });

    test("params with a new selection for the same input stamp it", () => {
      const d = filled();
      d.embeddingInitializedForAnchor = undefined;
      const p = viaJson<BlockParams>({ inputAnchor: datasetA, embedding: { scope: fr2Region() } });
      expect(applyParams(d, p).embeddingInitializedForAnchor).toBe(JSON.stringify(p.inputAnchor));
    });

    test("unchanged params keep it", () => {
      for (const [, data] of dataCases) {
        const d = data();
        const result = applyParams(d, viaJson(templateParams(d)));
        expect(result.embeddingInitializedForAnchor).toBe(d.embeddingInitializedForAnchor);
      }
    });
  });
});
