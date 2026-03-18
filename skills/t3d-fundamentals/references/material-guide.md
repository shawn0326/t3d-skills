# Material Guide

Use this reference when the user asks which material to choose, how core material properties map in t3d, or how to build custom shader materials.

For the deeper custom-GLSL workflow, built-in shader inputs, and mesh-shader examples, read `shader-guide.md`. For instancing and point-rendering implementation details, read `instancing-points-guide.md`.

## Core Mental Model

Most common mesh materials in t3d inherit from `Material` and share the same baseline property vocabulary.

For core t3d material usage, treat material construction and material configuration as two separate steps.

- Create the material instance first.
- Set material properties after construction.

This is an important difference from many three.js examples that teach passing many material properties directly into the constructor.

Common properties to keep in mind:

- `diffuse` and `diffuseMap`
- `opacity` and `transparent`
- `side`
- `depthTest` and `depthWrite`
- `alphaMap`
- `emissive` and `emissiveMap`
- `normalMap`
- `envMap`

When porting from three.js, do not default to `color` and `map` when the t3d property is actually `diffuse` and `diffuseMap`.

## Common Built-In Material Types

These are the main core materials exported directly from `t3d`.

### `BasicMaterial`

Use for:

- first-frame validation
- unlit meshes
- debugging whether geometry and render flow are working

Key trait:

- not affected by lights

### `LambertMaterial`

Use for:

- simple lit surfaces
- non-shiny materials
- scenes where the user wants lighting but does not need specular highlights

Key trait:

- light-reactive, simpler than `PhongMaterial` and `PBRMaterial`

### `PhongMaterial`

Use for:

- lit surfaces with specular highlights
- older non-PBR shiny materials
- cases where the user wants explicit `shininess` and `specular`

Key traits:

- has `shininess`
- has `specular`
- has `specularMap`

### `PBRMaterial`

Use for:

- modern default lit materials
- metallic-roughness workflow
- most realistic surface work in fundamentals and regular app scenes

Key traits:

- uses `roughness` / `roughnessMap`
- uses `metalness` / `metalnessMap`
- supports clearcoat-related properties

When the user does not know what lit material to pick, `PBRMaterial` is a strong default.

### `PBR2Material`

Use for:

- specular-glossiness workflow
- cases where the asset pipeline or data model is built around glossiness rather than metallic-roughness

Key traits:

- uses `specular`
- uses `glossiness`
- uses `specularMap`
- uses `glossinessMap`

### `PointsMaterial`

Use for:

- point cloud style rendering
- particle-like point rendering
- any mesh that should draw as points instead of triangles

Key traits:

- `size`
- `sizeAttenuation`
- draw mode is points

For dynamic point buffers and custom point shaders, use `instancing-points-guide.md` as the main follow-up reference.

### `LineMaterial`

Use for:

- line helpers
- wire-like geometry
- debug or helper visuals

Key traits:

- `lineWidth`
- draw mode is lines

Be careful teaching line width as a robust styling control. On many WebGL platforms it effectively stays at `1`.

### `ShaderMaterial`

Use for:

- custom shaders
- controlled shader extension work
- cases where built-in materials do not fit

See the dedicated construction pattern below.

Use `shader-guide.md` when the user also needs:

- built-in attribute and uniform names
- minimal mesh-shader examples
- chunk and define guidance
- compile-error troubleshooting

### `DepthMaterial` and `DistanceMaterial`

These are more utility-oriented than general surface materials.

Use them for:

- depth rendering
- shadow or special render passes
- debug visualization of depth or distance-oriented pipelines

Do not reach for them as everyday replacement surface materials.

## Material Selection Guide

- Use `BasicMaterial` when the first goal is "make sure something renders".
- Use `PBRMaterial` when the user wants the standard modern lit material.
- Use `LambertMaterial` when the user wants simple diffuse lighting.
- Use `PhongMaterial` when the user wants classic shiny highlights.
- Use `PBR2Material` when the workflow is specular-glossiness.
- Use `PointsMaterial` or `LineMaterial` when the geometry is not meant to draw as triangles.

## General Material Setup Pattern

For built-in and addon materials alike, prefer this pattern:

```javascript
const material = new t3d.PBRMaterial();

material.diffuse.setHex(0xffffff);
material.diffuseMap = texture;
material.transparent = true;
material.side = t3d.DRAW_SIDE.DOUBLE;
```

Do not teach constructor-time bulk property objects as the normal t3d pattern for material setup.

## Common Addon Materials

The package also exposes material addons through `t3d/addons/...`.

For fundamentals and common app work, these are the most useful generic addon materials to know.

Treat this section as a brief map, not as the new default path for first-scene setup.

### `AlphaHashedPBRMaterial`

Import from:

- `t3d/addons/materials/AlphaHashedPBRMaterial.js`

Use for:

- alpha-cutout style surfaces that need less harsh edges than simple discard
- foliage-like cases where hashed transparency is a better fit than plain alpha test

Mental model:

- starts from `PBRMaterial`
- swaps in a shader variant with alpha hash behavior

### `TransmissionPBRMaterial`

Import from:

- `t3d/addons/materials/TransmissionPBRMaterial.js`

Use for:

- transmissive glass-like materials
- refraction-style PBR surfaces
- workflows similar to glTF transmission features

Mental model:

- starts from `PBRMaterial`
- adds transmission-, thickness-, attenuation-, and ior-related uniforms and defines

### Instanced materials

Import from:

- `t3d/addons/materials/InstancedMaterial.js`

Useful exports include:

- `InstancedBasicMaterial`
- `InstancedPBRMaterial`
- `InstancedDepthMaterial`

Use for:

- GPU instancing workflows
- repeated meshes driven by `instanceMatrix`
- reducing draw calls for large numbers of repeated objects

This is an advanced workflow compared with ordinary first-scene material selection.

Prefer importing from `InstancedMaterial.js` directly. The older single-class files are deprecated wrappers.

For the geometry-side `instanceMatrix` setup and live update pattern, read `instancing-points-guide.md`.

### Batched materials

Import from:

- `t3d/addons/materials/BatchedMaterial.js`

Useful export:

- `BatchedPBRMaterial`

Use for:

- batched rendering workflows
- systems that drive per-draw transform and optional color data from batching textures
- reducing draw calls in batching-oriented scene organization

This is an advanced workflow compared with ordinary first-scene material selection.

Prefer importing from `BatchedMaterial.js` directly. The older `BatchedPBRMaterial.js` file is a deprecated wrapper.

### What This Guide Does Not Cover

Do not treat this guide as the home for special object-specific materials such as bitmap text or highly specialized reflection helpers. Keep fundamentals focused on reusable surface materials.

## `ShaderMaterial` Construction

`ShaderMaterial` expects a shader object in the constructor.

Put shader-definition data in the constructor object:

- `name`
- `defines`
- `uniforms`
- `vertexShader`
- `fragmentShader`

Set runtime flags after construction:

- `transparent`
- `blending`
- `drawMode`
- `side`
- `depthTest`
- `depthWrite`

This is not just a `ShaderMaterial` rule. It matches the broader t3d material setup style:

- constructor for material creation
- property assignment after construction

### Recommended Pattern

```javascript
import * as t3d from 't3d';

const material = new t3d.ShaderMaterial({
  name: 'MyShader',
  defines: {
    USE_FANCY_FEATURE: true
  },
  uniforms: {
    time: 0,
    color: [1, 1, 1]
  },
  vertexShader,
  fragmentShader
});

material.transparent = true;
material.blending = t3d.BLEND_TYPE.ADD;
material.side = t3d.DRAW_SIDE.DOUBLE;
```

Do not teach the constructor as a place to dump every runtime flag.

`shader-guide.md` should be the main home for advanced custom-shader guidance beyond this construction pattern.

## Material Property Notes

### Diffuse color and map

For many built-in materials, the baseline surface color path is:

- `material.diffuse`
- `material.diffuseMap`

Do not default to `material.color` or `material.map` when teaching core t3d material usage.

### Light-sensitive vs unlit materials

- `BasicMaterial` is unlit.
- `LambertMaterial`, `PhongMaterial`, `PBRMaterial`, and `PBR2Material` are light-sensitive.

If the user says a `PBRMaterial` looks black or flat, check lights and environment before blaming geometry.

For light selection and shadow setup, read `lights-shadows-guide.md`.

### Resource lifecycle

When the app is done with a material, dispose it explicitly:

```javascript
material.dispose();
```

Textures referenced by the material still need their own disposal lifecycle.

For the full disposal checklist and performance-oriented reuse rules, read `performance-guide.md`.

## Three.js Migration Notes

- Map three.js `color` to t3d `diffuse` when working with core materials.
- Map three.js `map` to t3d `diffuseMap` when working with core materials.
- Do not assume all material update habits transfer directly just because the APIs look similar.

For broader migration pitfalls, also read `threejs-migration-pitfalls.md`.
