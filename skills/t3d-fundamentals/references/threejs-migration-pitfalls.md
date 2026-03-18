# Three.js Migration Pitfalls

Always read this reference when the user is porting code, habits, or mental models from three.js to t3d, or when a bug report sounds like an API "should exist".

The biggest risk is not syntax. The biggest risk is assuming familiar-looking APIs behave as a drop-in replacement.

## Core Rule

t3d borrows a three.js-like API shape, but it is not fully compatible and should not be treated as a search-and-replace migration target.

When the user brings in three.js code, compare intent first, then rebuild the minimal t3d version from t3d's own render flow.

## Common API Differences

### Addon imports need package resolution or an `importmap`

Do not mix direct relative imports into `node_modules/t3d/examples/jsm/...` with addon modules that internally import `t3d` unless the runtime also knows how to resolve the bare `t3d` specifier.

- Prefer npm-style imports:
  - `import * as t3d from 't3d'`
  - `import { TubeBuilder } from 't3d/addons/geometries/builders/TubeBuilder.js'`
- In a plain browser example without a bundler, define an `importmap` in the page head for both:
  - `t3d`
  - `t3d/addons/`

If addon modules fail to load even though the file path looks correct, check module resolution first.

### Prefer npm installation over ad hoc copied source files

When possible, install `t3d` through npm instead of copying loose files into a project by hand.

This keeps:

- core imports and addon imports on the same package version
- example code aligned with the installed package structure
- the local package source easier to inspect and maintain

### No `t3d.Group`

- Wrong: `new t3d.Group()`
- Correct: `new t3d.Object3D()`

If the user only needs a transformable parent node, use `Object3D`.

### Rotation Uses `.euler`

- Wrong: `mesh.rotation.y += 0.1`
- Correct: `mesh.euler.y += 0.1`

`Object3D` exposes `position`, `scale`, `euler`, and `quaternion`. Do not assume a three.js-style `.rotation` property exists.

### `lookAt` Needs `target` And `up`

- Wrong: `camera.lookAt(target)`
- Correct: `camera.lookAt(target, new t3d.Vector3(0, 1, 0))`

Do not assume the up vector is optional in the same way a three.js example might imply.

### Material uses `diffuse` and `diffuseMap`

Do not write three.js-style `color` and `map` on core t3d materials when the actual properties are `diffuse` and `diffuseMap`.

- Wrong: `material.color.setHex(0xff0000)`
- Correct: `material.diffuse.setHex(0xff0000)`
- Wrong: `material.map = texture`
- Correct: `material.diffuseMap = texture`

### Material properties should be assigned after construction

Do not assume the usual three.js pattern of passing a large property object into the material constructor is the default t3d style.

- Prefer `const material = new t3d.PBRMaterial();`
- Then assign properties such as `diffuse`, `diffuseMap`, `transparent`, `side`, `depthTest`, and `depthWrite`

Keep this rule in mind for built-in materials as well as addon materials. `ShaderMaterial` is the special case where the constructor still takes a shader definition object, but runtime flags still belong after construction.

### Geometry Does Not Expose Three.js-Style Transform Helpers

Do not assume helpers like `geometry.translate()` or `geometry.rotateX()` exist on core geometry types.

- Prefer moving the `Mesh` or parent `Object3D`.
- Only mutate geometry attribute data directly when the task truly requires geometry-space edits.

### `PlaneGeometry` is XZ-aligned by default

Do not assume `PlaneGeometry` matches the usual three.js starter mental model.

In t3d, `PlaneGeometry` vertices are built on the `XZ` plane with a `+Y` normal.

- A fresh `new t3d.PlaneGeometry(...)` already works as a floor or ground patch.
- To turn it into a vertical card, sign, or wall-like quad, rotate the mesh instead of assuming it already starts in `XY`.

### `ConeGeometry` May Not Exist In The Expected Core API

If the user expects `ConeGeometry` from three.js-style examples, use `CylinderGeometry(0, radius, height, radialSegments)` as the closest core replacement.

## Renderer Pitfalls

### Assuming the render loop is interchangeable

Do not assume a three.js render loop can be copied over unchanged.

If a user only ports setup code and ends with a single render call, the result may be blank or stale. For the exact frame order and what each step does, read `renderer-flow.md`.

### Assuming the renderer API shape is identical

Guide users toward the actual t3d render path rather than trying to preserve the exact three.js renderer API shape.

The important question is not "what is the same method name?" but "what steps prepare scene data and what step actually draws?"

### Assuming default scene setup behaves the same

Do not rely on vague defaults when porting first-scene examples.

- Set up a real `WebGL2` context, or use a higher-level wrapper that creates one intentionally.
- Create a `ScreenRenderTarget` for the visible path when working at the `WebGLRenderer` level.
- Set camera projection explicitly.
- Use a minimal known-good scene before layering abstractions.

### Assuming lit and unlit starter materials can be swapped without consequences

When the user only wants to confirm that something renders, consider `BasicMaterial` first.

If the user starts with `PBRMaterial`, `PhongMaterial`, or `LambertMaterial`, make sure basic lighting is present before treating the material as broken.

## Shader Pitfalls

### `ShaderMaterial` constructor is not a general material-property bag

Keep the same two-step mental model here:

- Put shader-definition fields such as `name`, `defines`, `uniforms`, `vertexShader`, and `fragmentShader` in the constructor object.
- Set runtime flags after construction.

For the full `ShaderMaterial` construction pattern and broader material rules, read `material-guide.md`. For built-in shader inputs and minimal t3d-native examples, read `shader-guide.md`.

### Raw shader code may need explicit attributes and uniforms

If a custom shader fails to compile, declare the attributes and matrices you actually use instead of assuming built-in chunks will inject everything automatically.

### Shader compilation errors about missing attributes or uniforms

If the user reports errors such as:

- `Vertex shader is not compiled`
- `'a_Uv' : undeclared identifier`
- missing `a_Position`, `a_Normal`, or matrix uniforms

do not assume raw `ShaderMaterial` code will automatically receive every attribute or uniform name that a built-in shader path uses.

Standard t3d shader chunks and built-in material paths rely on renderer-side program setup and predefined conventions. In a custom `ShaderMaterial`, especially when writing raw shader code, it is safer to declare the inputs you actually use.

Use explicit declarations when needed:

```glsl
attribute vec3 a_Position;
attribute vec2 a_Uv;
attribute vec3 a_Normal;

uniform mat4 u_Model;
uniform mat4 u_View;
uniform mat4 u_Projection;
```

If the shader still fails, reduce it to the smallest working version first, then add back varyings, chunk includes, and extra uniforms one step at a time.

## Buffer And Resource Pitfalls

### Dynamic buffer updates often need `version++`

Do not assume a three.js-style `needsUpdate` flag exists on every mutable GPU-facing object.

After mutating typed-array-backed buffer data, increment the relevant buffer or resource version when the API expects versioned updates.

### Dispose GPU resources explicitly

t3d will not automatically dispose GPU resources just because JavaScript objects go out of scope.

- Call `geometry.dispose()`
- Call `material.dispose()`
- Call `texture.dispose()`
- Call `renderTarget.dispose()`

For detailed geometry workflow, read `geometry-guide.md`. For line- and curve-driven builders, read `lines-curves-guide.md`. For detailed material workflow, read `material-guide.md`. For custom GLSL, read `shader-guide.md`. For instancing and points, read `instancing-points-guide.md`. For disposal, draw-call, and clustered-lighting guidance, read `performance-guide.md`. For light and shadow setup, read `lights-shadows-guide.md`. For frame-order debugging, read `renderer-flow.md`.
