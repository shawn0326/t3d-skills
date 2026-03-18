# Performance Guide

Use this reference when the user is asking about memory leaks, resource lifetime, too many draw calls, too many dynamic lights, or general scene performance.

## Resource Lifecycle

T3D does not automatically release GPU resources when JavaScript objects go out of scope.

If a geometry, material, texture, or render target is no longer needed, dispose it explicitly:

- `geometry.dispose()`
- `material.dispose()`
- `texture.dispose()`
- `renderTarget.dispose()`

This matters for:

- scene teardown
- replacing assets at runtime
- temporary render targets
- debug helpers or preview meshes that are created and destroyed repeatedly

## Reuse Before Recreate

Avoid creating new `Geometry` or `Material` instances every frame or inside hot loops unless the workflow truly requires it.

Prefer:

- one shared `Geometry` for repeated meshes
- one shared `Material` for repeated meshes that render the same way
- mutating transforms, uniforms, or small data buffers instead of rebuilding whole resources

If the user is creating lots of visually similar objects, ask first whether the real need is:

- shared geometry and shared material
- instancing
- batching

## Draw Call Reduction

When performance is limited by many visible objects, draw calls are often the first thing to inspect.

Good strategies in the current fundamentals scope:

- merge static geometry when objects share the same material
- use instanced materials for many repeated objects
- use batched materials when the scene is organized around batching workflows

### Static Geometry Merge

For static objects with the same material, `GeometryUtils.mergeGeometries(...)` is the simplest first optimization.

Use it when:

- objects do not need independent transforms after setup
- objects really can share one material
- reducing draw calls matters more than per-object editability

### Instancing And Batching

If the scene contains many repeated objects, prefer:

- `InstancedBasicMaterial`
- `InstancedPBRMaterial`
- `BatchedPBRMaterial`

These are covered in `material-guide.md`, but this file is the place to decide *when* to reach for them. For the actual `instanceMatrix` setup and point-oriented rendering patterns, read `instancing-points-guide.md`.

## Many Dynamic Lights

Large numbers of dynamic point lights and spot lights can become expensive in a forward-rendered scene.

When the scene has many non-shadowed point or spot lights, clustered lighting is the main built-in strategy to consider.

```javascript
renderer.lightingOptions.clustered.enabled = true;
renderer.lightingOptions.clustered.gridDimensions.set(16, 8, 32);
renderer.lightingOptions.clustered.version++;
```

### What Clustered Lighting Covers

Based on the current renderer source:

- clustered lighting applies to non-shadowed point lights
- clustered lighting applies to non-shadowed spot lights
- point lights and spot lights that cast shadows still stay on the normal shadowed path

So this is not a blanket fix for every light type.

### Practical Rules

- Try clustered lighting when there are many dynamic point or spot lights without shadows.
- Do not expect it to solve the cost of shadow-casting lights.
- If you change clustered options such as `gridDimensions`, increment `renderer.lightingOptions.clustered.version`.
- Start with the default grid and only tune it if the scene actually needs it.

## Fast Troubleshooting Order

When a t3d scene is slow, inspect in roughly this order:

1. Too many draw calls
2. Too many dynamic lights
3. Too many shadowed lights
4. Too many large temporary render targets
5. Too much per-frame resource creation

## Cross References

- Read `geometry-guide.md` for `GeometryUtils.mergeGeometries(...)` and geometry structure details.
- Read `material-guide.md` for instanced and batched material types.
- Read `instancing-points-guide.md` for concrete instancing and point-rendering implementation.
- Read `lights-shadows-guide.md` when the bottleneck is really light and shadow setup, not just raw object count.
- Read `renderer-flow.md` before blaming performance on the wrong layer when the real issue is an incorrect render path.
