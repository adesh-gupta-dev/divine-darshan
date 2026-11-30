import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Document } from "@gltf-transform/core";
import * as THREE from "three";
import sharp from "sharp";
import { MeshoptDecoder } from "meshoptimizer";
import {
  ROOT,
  createIO,
  inspectMurti,
  prepareMurti,
  publishMurti,
} from "../scripts/models/murti-pipeline.mjs";

// Synthetic geometry is strictly a test fixture, never a deity asset or public model.
async function fixture() {
  const document = new Document(),
    buffer = document.createBuffer(),
    geometry = new THREE.SphereGeometry(0.5, 128, 128);
  const make = (name, array, type) =>
    document
      .createAccessor(name)
      .setType(type)
      .setArray(array)
      .setBuffer(buffer);
  const base = await sharp({
    create: { width: 2, height: 2, channels: 3, background: "#805f39" },
  })
    .png()
    .toBuffer();
  const normal = await sharp({
    create: {
      width: 2,
      height: 2,
      channels: 3,
      background: { r: 128, g: 128, b: 255 },
    },
  })
    .png()
    .toBuffer();
  const orm = await sharp({
    create: {
      width: 2,
      height: 2,
      channels: 3,
      background: { r: 255, g: 150, b: 220 },
    },
  })
    .png()
    .toBuffer();
  const tex = (name, image) =>
    document.createTexture(name).setImage(image).setMimeType("image/png");
  const packed = tex("ORM_test_only", orm);
  const material = document
    .createMaterial("synthetic_test_material")
    .setBaseColorTexture(tex("base_test_only", base))
    .setNormalTexture(tex("normal_test_only", normal))
    .setMetallicRoughnessTexture(packed)
    .setOcclusionTexture(packed);
  const primitive = document
    .createPrimitive()
    .setAttribute(
      "POSITION",
      make("positions", geometry.attributes.position.array, "VEC3"),
    )
    .setAttribute(
      "NORMAL",
      make("normals", geometry.attributes.normal.array, "VEC3"),
    )
    .setAttribute(
      "TEXCOORD_0",
      make("UV0", geometry.attributes.uv.array, "VEC2"),
    )
    .setIndices(make("indices", geometry.index.array, "SCALAR"))
    .setMaterial(material);
  const mesh = document
    .createMesh("SYNTHETIC_TEST_SPHERE_NOT_A_MURTI")
    .addPrimitive(primitive);
  document
    .createScene()
    .addChild(document.createNode().setMesh(mesh).setTranslation([0, 0.5, 0]));
  geometry.dispose();
  return document;
}

test("technical validation accepts a complete bounded GLB but still requires iconographic review", async () => {
  const document = await fixture(),
    bytes = await createIO().writeBinary(document),
    report = await inspectMurti(document, bytes, "desktop");
  assert.equal(report.technicalPassed, true, report.errors.join("\n"));
  assert.ok(report.triangles >= 20000 && report.triangles <= 40000);
  assert.ok(
    report.manualReviewRequired.includes(
      "iconographic accuracy and peaceful expression",
    ),
  );
});
test("validation rejects absent PBR maps, UVs, cameras, bad origin and excess size", async () => {
  const document = await fixture(),
    primitive = document.getRoot().listMeshes()[0].listPrimitives()[0];
  primitive.setAttribute("TEXCOORD_0", null);
  document.getRoot().listMaterials()[0].setNormalTexture(null);
  document
    .createScene()
    .addChild(document.createNode().setCamera(document.createCamera()));
  const bytes = await createIO().writeBinary(document),
    report = await inspectMurti(document, bytes, "desktop");
  assert.equal(report.technicalPassed, false);
  assert.ok(report.errors.some((e) => e.includes("Missing UV0")));
  assert.ok(report.errors.some((e) => e.includes("Missing normal map")));
  assert.ok(report.errors.some((e) => e.includes("Cameras")));
  const moved = await fixture();
  moved.getRoot().listNodes()[0].setTranslation([1, 0, 0]);
  const misplaced = await inspectMurti(
    moved,
    await createIO().writeBinary(moved),
    "desktop",
  );
  assert.ok(misplaced.errors.some((e) => e.includes("Origin")));
  const oversized = await inspectMurti(
    await fixture(),
    new Uint8Array(3000000),
    "desktop",
  );
  assert.ok(oversized.errors.some((e) => e.includes("3,000,000")));
});
test("preparation produces two meshopt GLBs within their LOD budgets without publishing them", async () => {
  const manifestFile = new URL("../src/features/deities/assets/murti-manifest.json", import.meta.url);
  const originalManifest = await readFile(manifestFile, "utf8");
  const base = path.join(ROOT, ".tmp/murti-tests");
  await mkdir(base, { recursive: true });
  const directory = await mkdtemp(path.join(base, "synthetic-")),
    source = path.join(directory, "synthetic-source.glb");
  await writeFile(source, await createIO().writeBinary(await fixture()));
  const reports = await prepareMurti("ganesh", source, {
    outputDirectory: path.join(directory, "candidates"),
  });
  for (const lod of ["desktop", "mobile"])
    assert.equal(
      reports[lod].technicalPassed,
      true,
      `${lod}: ${reports[lod].errors.join("\n")}`,
    );
  const review = JSON.parse(
    await readFile(path.join(directory, "candidates/review.json"), "utf8"),
  );
  assert.equal(review.iconographyApproved, false);
  assert.equal(review.source, null);
  await MeshoptDecoder.ready;
  const bytes = await readFile(
    path.join(directory, "candidates/desktop.candidate.glb"),
  );
  const roundtrip = await createIO().readBinary(bytes);
  assert.ok(
    roundtrip
      .getRoot()
      .listExtensionsUsed()
      .some((e) => e.extensionName === "EXT_meshopt_compression"),
  );
  assert.equal(await readFile(manifestFile, "utf8"), originalManifest);
  await assert.rejects(publishMurti("ganesh", {candidateDirectory:path.join(directory,"candidates")}), /Complete the source\/license/);
  // Integral accessories require a documented iconographic variant, not just a switch.
  await writeFile(path.join(directory,"candidates/review.json"),JSON.stringify({...review,
    source:"synthetic test fixture",license:"test only",reviewedBy:"test",iconographyApproved:true,
    noInternalOrBackgroundGeometry:true,materialsAndUVApproved:true,views:["front","back","left","right"],
    variant:{accessoryMode:"integral"},forehead:[0,.8,0],
  }));
  await assert.rejects(publishMurti("ganesh", {candidateDirectory:path.join(directory,"candidates")}), /Complete the source\/license/);
  assert.equal(await readFile(manifestFile, "utf8"), originalManifest);
});
test("unknown deities cannot be published", async () => {
  await assert.rejects(publishMurti("not-a-deity"), /Unknown murti/);
});
