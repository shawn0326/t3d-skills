# Shader Guide

Use this reference when the user needs a custom `ShaderMaterial`, asks which built-in shader inputs t3d already provides, or needs a minimal GLSL example that matches t3d's own source and examples.

## Core Mental Model

In t3d, `ShaderMaterial` is the lowest-level general-purpose material path for custom mesh shaders.

The constructor takes a shader-definition object:

- `name`
- `defines`
- `uniforms`
- `vertexShader`
- `fragmentShader`

Runtime material flags still belong after construction:

- `transparent`
- `blending`
- `side`
- `depthTest`
- `depthWrite`
- `drawMode`

## Common Built-In Inputs

These are the most important built-in names to know when writing mesh shaders that follow t3d conventions.

### Common attributes

- `a_Position`
- `a_Normal`
- `a_Uv`
- `a_Color`
- `a_Tangent`

Only declare the attributes that your geometry and shader actually use.

### Common matrix and camera uniforms

- `u_Model`
- `u_View`
- `u_Projection`
- `u_ProjectionView`
- `u_CameraPosition`

These appear throughout t3d's built-in shader chunks and many addon shader examples.

### Common material and scene uniforms

Depending on material features and scene state, t3d also uses names such as:

- `u_Color`
- `u_Opacity`
- `diffuseMap`
- `alphaMap`
- `normalMap`
- `emissive`
- `uvTransform`
- `u_PointSize`
- `u_FogColor`
- `u_FogDensity`
- `u_FogNear`
- `u_FogFar`

Do not assume every one of these is automatically meaningful in a raw custom shader. Only rely on the inputs you explicitly declare and intentionally use.

## Minimal Mesh Shader Example

This is the best first pattern to teach for a custom mesh shader:

```javascript
import * as t3d from 't3d';

const material = new t3d.ShaderMaterial({
  name: 'WaveTint',
  uniforms: {
    time: 0,
    tint: [0.2, 0.8, 1.0]
  },
  vertexShader: `
    attribute vec3 a_Position;
    attribute vec2 a_Uv;

    uniform mat4 u_ProjectionView;
    uniform mat4 u_Model;
    uniform float time;

    varying vec2 v_Uv;

    void main() {
      vec3 position = a_Position;
      position.y += sin(position.x * 2.0 + time) * 0.15;

      v_Uv = a_Uv;
      gl_Position = u_ProjectionView * u_Model * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    precision highp float;

    uniform vec3 tint;
    varying vec2 v_Uv;

    void main() {
      vec3 color = mix(vec3(0.04, 0.05, 0.08), tint, v_Uv.y);
      gl_FragColor = vec4(color, 1.0);
    }
  `
});

material.side = t3d.DRAW_SIDE.DOUBLE;
```

This matches the style used in `examples/material_shadermaterial.html`:

- declare the attributes and uniforms you actually use
- transform with `u_ProjectionView * u_Model`
- update `material.uniforms` from JavaScript each frame

## Basic Normal-Aware Mesh Shader Example

When a custom shader needs world- or view-related lighting math, start by declaring normals and building the normal transform yourself:

```glsl
attribute vec3 a_Position;
attribute vec3 a_Normal;

uniform mat4 u_Model;
uniform mat4 u_View;
uniform mat4 u_Projection;

varying vec3 v_Normal;
varying vec3 v_WorldPos;

void main() {
  vec4 worldPosition = u_Model * vec4(a_Position, 1.0);
  v_WorldPos = worldPosition.xyz;
  mat3 normalMatrix = transpose(inverse(mat3(u_Model)));
  v_Normal = normalize(normalMatrix * a_Normal);

  gl_Position = u_Projection * u_View * worldPosition;
}
```

This is the same general direction used by t3d's built-in shader chunks:

- transform positions with model and view/projection matrices
- derive normals with the inverse-transpose path when needed
- avoid assuming a three.js-style helper library is already injected into a raw shader

## Shader Chunks And Defines

t3d's built-in materials rely on shader chunks and preprocessor defines such as:

- `#include <common_vert>`
- `#include <normal_vert>`
- `#include <pvm_vert>`
- `USE_PBR`
- `USE_PHONG`
- `USE_ENV_MAP`
- `USE_SHADOW`

These are powerful, but they are part of t3d's full program-building path.

When teaching a first custom shader:

- prefer explicit GLSL over aggressive chunk reuse
- introduce chunk-based extension only when the user is already modifying built-in shader logic
- do not imply that a raw `ShaderMaterial` automatically receives every chunk dependency or helper function

## Updating Uniforms

Update uniforms directly on `material.uniforms`:

```javascript
material.uniforms.time += delta;
material.uniforms.tint[0] = 1.0;
```

For simple numeric arrays and scalars, this direct mutation style is the normal first choice.

## Common Shader Problems

### Missing attributes or uniforms

If the shader reports missing names such as `a_Uv`, `a_Normal`, or `u_ProjectionView`, explicitly declare them in GLSL and make sure the geometry really provides the corresponding attributes.

### Assuming built-in lighting appears automatically

`ShaderMaterial` does not become a lit PBR material just because the scene contains lights.

If the user wants:

- ordinary lit shading
- shadows
- env-map-driven PBR response

then a built-in material or a built-in shader extension path is often the better starting point.

### Forgetting geometry-side attribute names

If the shader expects `a_Uv`, `a_Color`, or `instanceMatrix`, the geometry must expose attributes with exactly those names.

### Choosing the wrong tool for full-screen effects

For post-processing and screen-space image work, prefer the composer path or `ShaderPostPass` rather than teaching a regular mesh `ShaderMaterial` first.

## When To Reach For `ShaderMaterial`

- the user needs a custom vertex deformation
- the user needs a custom fragment color model
- the effect belongs on a mesh, not a screen-space post pass
- built-in materials are close, but not close enough

Do not reach for it first when the real problem is:

- missing light setup
- incorrect scene update order
- a plain PBR surface that only needs textures or parameters

## Cross References

- Read `material-guide.md` for built-in material selection and the broader material setup style.
- Read `threejs-migration-pitfalls.md` for compile-error-oriented migration pitfalls.
- Read `instancing-points-guide.md` when the custom shader is for instancing or point-based rendering.
