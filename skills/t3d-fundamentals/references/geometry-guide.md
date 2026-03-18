# Geometry Guide

Use this reference when the user asks how to choose geometry, create custom geometry, or work with addon geometry and geometry builders.

For the dedicated path- and line-oriented workflow around `CurvePath`, `TubeBuilder`, and `RouteBuilder`, read `lines-curves-guide.md`.

## Core Mental Model

In t3d, a `Geometry` is assembled from:

- an optional index
- named attributes such as `a_Position`, `a_Normal`, and `a_Uv`
- `Attribute` wrappers around `Buffer`
- typed arrays that hold the actual vertex data

Compared with three.js-style examples, the t3d geometry layer is a bit more explicit about buffers and attribute names.

## Built-In Core Geometry

These core geometry types are exported directly from `t3d` and are the first options to try for standard meshes:

- `BoxGeometry`
- `PlaneGeometry`
- `SphereGeometry`
- `CylinderGeometry`
- `TorusKnotGeometry`

Use them when the user needs a standard primitive and does not need custom topology.

### Quick Selection Guide

- Use `BoxGeometry` for boxes, blocks, rooms, and placeholder meshes.
- Use `PlaneGeometry` for floors, billboards, quads, and fullscreen surfaces.
- Use `SphereGeometry` for spheres, sky proxies, and rounded placeholder meshes.
- Use `CylinderGeometry` for cylinders, cones via zero top radius, and many simple column-like shapes.
- Use `TorusKnotGeometry` mostly for demos, debugging, or decorative meshes.

### `PlaneGeometry` Orientation

In t3d, `PlaneGeometry` is generated on the `XZ` plane with normals pointing along `+Y`.

That means:

- use it directly for roads, floors, puddles, and ground decals
- rotate the mesh when you want a vertical panel, sign, fog card, or wall-like quad

This differs from the common three.js expectation that a default plane starts in `XY`.

## Addon Geometry

The package also exposes addon geometry through `t3d/addons/...`.

Useful generic addon geometry includes:

- `t3d/addons/geometries/CapsuleGeometry.js`
- `t3d/addons/geometries/CircleGeometry.js`

### When To Use Them

- Use `CapsuleGeometry` for characters, colliders, and rounded pillar-like meshes.
- Use `CircleGeometry` for discs, flat radial surfaces, decals, and simple round masks.

If the user only needs a generic primitive and one of these fits, prefer importing the ready-made addon geometry instead of rebuilding it manually.

## Geometry Builders

Addon builders are useful when the user needs generated geometry data for a path, shape, profile, or procedural workflow.

Available builder modules include:

- `t3d/addons/geometries/builders/TubeBuilder.js`
- `t3d/addons/geometries/builders/ExtrudeShapeBuilder.js`
- `t3d/addons/geometries/builders/LatheBuilder.js`
- `t3d/addons/geometries/builders/PolygonBuilder.js`
- `t3d/addons/geometries/builders/PolyhedronBuilder.js`
- `t3d/addons/geometries/builders/RouteBuilder.js`
- `t3d/addons/geometries/builders/TorusBuilder.js`
- `t3d/addons/geometries/builders/EdgesBuilder.js`

### Important Builder Pattern

Most builders return raw geometry data instead of a ready-to-render `Geometry` instance.

That means the usual flow is:

1. call the builder to get arrays like `positions`, `normals`, `uvs`, and `indices`
2. create a `Geometry`
3. wrap arrays in `Buffer`
4. wrap buffers in `Attribute`
5. attach them with `addAttribute(...)` and `setIndex(...)`

### Builder Example

```javascript
import { Geometry, Attribute, Buffer } from 't3d';
import { TubeBuilder } from 't3d/addons/geometries/builders/TubeBuilder.js';

const data = TubeBuilder.getGeometryData(frames, {
  radius: 0.1,
  radialSegments: 8
});

const geometry = new Geometry();

geometry.setIndex(new Attribute(
  new Buffer(
    data.positions.length / 3 > 65536 ? new Uint32Array(data.indices) : new Uint16Array(data.indices),
    1
  )
));

geometry.addAttribute('a_Position', new Attribute(new Buffer(new Float32Array(data.positions), 3)));
geometry.addAttribute('a_Normal', new Attribute(new Buffer(new Float32Array(data.normals), 3)));
geometry.addAttribute('a_Uv', new Attribute(new Buffer(new Float32Array(data.uvs), 2)));

geometry.computeBoundingBox();
geometry.computeBoundingSphere();
```

Use this pattern whenever a builder returns geometry data instead of a geometry object.

If the builder is driven by curve frames or path sampling, use `lines-curves-guide.md` as the main reference.

## Custom Geometry

When the user needs a custom mesh shape, build it the same way the built-in geometry classes do:

1. collect arrays for positions, normals, uvs, and indices
2. create a `Geometry`
3. set the index
4. add attributes
5. compute bounds

### Minimal Custom Geometry Example

```javascript
import { Geometry, Attribute, Buffer } from 't3d';

const positions = new Float32Array([
  0, 1, 0,
  -1, -1, 0,
  1, -1, 0
]);

const normals = new Float32Array([
  0, 0, 1,
  0, 0, 1,
  0, 0, 1
]);

const uvs = new Float32Array([
  0.5, 1,
  0, 0,
  1, 0
]);

const indices = new Uint16Array([0, 1, 2]);

const geometry = new Geometry();
geometry.setIndex(new Attribute(new Buffer(indices, 1)));
geometry.addAttribute('a_Position', new Attribute(new Buffer(positions, 3)));
geometry.addAttribute('a_Normal', new Attribute(new Buffer(normals, 3)));
geometry.addAttribute('a_Uv', new Attribute(new Buffer(uvs, 2)));

geometry.computeBoundingBox();
geometry.computeBoundingSphere();
```

### Attribute Naming

For standard mesh geometry, prefer these names:

- `a_Position`
- `a_Normal`
- `a_Uv`
- `a_Color`
- `a_Tangent`

Some helper or specialized objects may use different names, but for general mesh work these are the baseline names to teach.

### What To Remember When Editing Geometry Later

- If you mutate an attribute buffer array in place, increment `attribute.buffer.version`.
- If you mutate the index buffer array in place, increment `geometry.index.buffer.version`.
- If you replace whole attribute objects or change geometry structure, increment `geometry.version`.

## Geometry Utilities

The addon utility module `t3d/addons/geometries/GeometryUtils.js` is useful for common post-processing tasks on geometry.

Useful helpers include:

- `computeNormals(geometry)`
- `computeTangents(geometry)`
- `mergeGeometries(geometries, useGroups)`
- `applyMatrix4(geometry, matrix, updateBoundings)`
- `getWireframeAttribute(geometry)`

Reach for `GeometryUtils` when the user already has geometry data and needs derived normals, tangents, merging, or geometry-space transforms.

### Performance Note About Merging

`mergeGeometries(...)` is also one of the main static-scene draw-call optimizations.

Use it when:

- the meshes are static
- the meshes can share one material
- the user is hitting draw-call limits more than editability limits

For the broader decision of merge vs instancing vs batching, read `performance-guide.md`. For path-specific builders and curve math helpers, read `lines-curves-guide.md`.

## Three.js Migration Notes

When porting from three.js:

- Do not assume geometry helper methods like `translate()` or `rotateX()` exist on core geometry types.
- Prefer moving the `Mesh` unless the user truly needs geometry-space edits.
- Expect custom geometry work to be more explicit about `Buffer` and `Attribute`.

For migration-specific gotchas, also read `threejs-migration-pitfalls.md`.
