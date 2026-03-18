# Instancing And Points Guide

Use this reference when the user needs many repeated meshes, point clouds, particle-like points, or custom point shaders.

## Instancing Mental Model

Instancing is the right tool when:

- many objects share the same base geometry
- many objects share the same material model
- each instance mainly differs by transform

In t3d's addon workflow, the usual instancing path is:

1. start from one base geometry
2. add an `instanceMatrix` attribute
3. set `instanceMatrixAttribute.divisor = 1`
4. set `geometry.instanceCount`
5. use an instancing-aware material such as `InstancedPBRMaterial`

## Instanced Materials

Import from:

- `t3d/addons/materials/InstancedMaterial.js`

Useful exports:

- `InstancedBasicMaterial`
- `InstancedPBRMaterial`
- `InstancedDepthMaterial`

These materials inject the extra shader logic for:

- `attribute mat4 instanceMatrix`
- the `USE_INSTANCING` define
- an `instanceOffset` uniform

## Basic Instancing Example

```javascript
import * as t3d from 't3d';
import { InstancedPBRMaterial } from 't3d/addons/materials/InstancedMaterial.js';

const baseGeometry = new t3d.BoxGeometry(1, 1, 1);
const geometry = baseGeometry.clone();

const matrices = [];
const matrix = new t3d.Matrix4();
const position = new t3d.Vector3();
const quaternion = new t3d.Quaternion();
const scale = new t3d.Vector3(1, 1, 1);

for (let i = 0; i < 1000; i++) {
  position.set((i % 50) - 25, 0, Math.floor(i / 50) - 10);
  quaternion.set(0, 0, 0, 1);
  matrix.compose(position, quaternion, scale);
  matrix.toArray(matrices, i * 16);
}

const instanceMatrixAttribute = new t3d.Attribute(
  new t3d.Buffer(new Float32Array(matrices), 16)
);
instanceMatrixAttribute.divisor = 1;

geometry.addAttribute('instanceMatrix', instanceMatrixAttribute);
geometry.instanceCount = 1000;

const material = new InstancedPBRMaterial();
const mesh = new t3d.Mesh(geometry, material);
```

This matches the pattern used in the package's instancing examples and glTF instancing extension code.

If many instances spread far away from the original mesh bounds, also verify frustum culling behavior. In some scenes it is safer to disable culling on the instanced mesh or provide bounds that cover the real instance spread.

## Updating Instanced Transforms Later

If the instance matrices change in place:

```javascript
const matricesAttribute = geometry.getAttribute('instanceMatrix');

// mutate matricesAttribute.buffer.array ...

matricesAttribute.buffer.version++;
```

Do not rebuild the whole geometry each frame when the real need is just updated instance transforms.

## Choosing Between Merge, Instancing, And Batching

- Merge when objects are static and can truly become one geometry.
- Use instancing when many objects share the same geometry and mostly differ by transform.
- Use batching when the renderer path is built around batched draw data rather than a plain repeated-mesh model.

For the optimization tradeoff, read `performance-guide.md`.

## Points Mental Model

For point-based rendering, there are two main patterns:

1. `PointsMaterial` for simple point rendering
2. `ShaderMaterial` with `drawMode = DRAW_MODE.POINTS` for custom particle logic

## `PointsMaterial`

`PointsMaterial` is the simplest entry point for:

- point clouds
- debug point sets
- lightweight particle-like point visuals

Key properties:

- `size`
- `sizeAttenuation`
- `drawMode = DRAW_MODE.POINTS`

Basic example:

```javascript
const geometry = new t3d.Geometry();
geometry.addAttribute(
  'a_Position',
  new t3d.Attribute(new t3d.Buffer(new Float32Array([
    -1, 0, 0,
     0, 1, 0,
     1, 0, 0
  ]), 3))
);

const material = new t3d.PointsMaterial();
material.size = 12;
material.sizeAttenuation = true;
material.diffuse.setHex(0xffaa33);

const points = new t3d.Mesh(geometry, material);
```

Important source note:

- `PointsMaterial` is not a lit material path
- if the user expects ordinary scene lighting to affect points, explain that point rendering is a separate workflow

## Updating Point Positions

When point positions live in a buffer and change in place:

```javascript
const positionAttribute = geometry.getAttribute('a_Position');

// mutate positionAttribute.buffer.array ...

positionAttribute.buffer.version++;
```

The same version-update rule applies to point clouds and other dynamic geometry buffers.

## Custom Point Shaders

When the user needs:

- animated particles
- per-point size logic
- custom sprite alpha
- lifetime-based color changes

switch to `ShaderMaterial` and set the draw mode yourself:

```javascript
const material = new t3d.ShaderMaterial({
  uniforms: {
    time: 0,
    pointSize: 8
  },
  vertexShader: `
    attribute vec3 a_Position;
    uniform mat4 u_ProjectionView;
    uniform mat4 u_Model;
    uniform float pointSize;
    uniform float time;

    void main() {
      vec3 position = a_Position;
      position.y += sin(time + position.x) * 0.1;
      gl_Position = u_ProjectionView * u_Model * vec4(position, 1.0);
      gl_PointSize = pointSize;
    }
  `,
  fragmentShader: `
    precision highp float;

    void main() {
      vec2 uv = gl_PointCoord * 2.0 - 1.0;
      float alpha = 1.0 - smoothstep(0.7, 1.0, length(uv));
      gl_FragColor = vec4(1.0, 0.6, 0.1, alpha);
    }
  `
});

material.drawMode = t3d.DRAW_MODE.POINTS;
material.transparent = true;
material.depthWrite = false;
```

This is the right baseline when `PointsMaterial` is too limited.

## When To Use `ParticleContainer`

The addon `t3d/addons/objects/ParticleContainer.js` is an advanced, purpose-built particle system with its own shader and attribute workflow.

Use it when:

- the scene is truly particle-system oriented
- the user needs many billboard-like particles with richer lifecycle behavior

Do not teach it as the first point-rendering example.

## Common Mistakes

- Using a normal `PBRMaterial` and expecting instanced transforms to work automatically.
- Adding `instanceMatrix` without setting `divisor = 1`.
- Forgetting `geometry.instanceCount`.
- Letting the original small mesh bounds cull a much larger instanced field by mistake.
- Mutating instance or point buffers without incrementing `buffer.version`.
- Expecting `PointsMaterial` to behave like a fully lit mesh material.

## Cross References

- Read `material-guide.md` for the material-selection overview.
- Read `shader-guide.md` when instancing or point rendering needs custom shader code.
- Read `performance-guide.md` for the “should I instance this?” decision.
