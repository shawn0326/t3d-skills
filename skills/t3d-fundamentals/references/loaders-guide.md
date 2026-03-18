# Loaders Guide

Use this reference when the user needs to load models, textures, or environment maps from `t3d/addons/loaders/...`.

## Core Mental Model

T3D loaders in `t3d/addons/` are part of the normal workflow for asset ingestion. They are not "unofficial extras", but they should still be introduced only when the task actually needs external assets.

Prefer npm-style imports:

```javascript
import { GLTFLoader } from 't3d/addons/loaders/glTF/GLTFLoader.js';
```

If the runtime is a plain browser page, make sure the page defines an `importmap` for both `t3d` and `t3d/addons/`.

## Loader Selection Guide

- Use `GLTFLoader` for `.gltf` and `.glb` scenes and models.
- Use `Texture2DLoader` for ordinary 2D textures.
- Use `TextureCubeLoader` for cubemap textures used as environment inputs.
- Use `KTX2TextureLoader` when the user wants to load a standalone `.ktx2` texture as a `Texture2D`.
- Add `DRACOLoader` only when the glTF asset uses Draco-compressed geometry.
- Add `KTX2Loader` when the glTF pipeline needs KTX2 / Basis support and the loader must be configured with renderer capabilities.

## `GLTFLoader`

Import from:

- `t3d/addons/loaders/glTF/GLTFLoader.js`

### What it returns

`GLTFLoader.load(url)` returns a Promise that resolves to a `GLTFResource`.

The most important fields for fundamentals are:

- `resource.root`
- `resource.animations`
- `resource.materials`
- `resource.textures`

### Basic pattern

```javascript
import { GLTFLoader } from 't3d/addons/loaders/glTF/GLTFLoader.js';

const loader = new GLTFLoader();

loader.load('./model.glb').then(resource => {
  scene.add(resource.root);
});
```

### Draco and KTX2

`GLTFLoader` can be configured with addon decoders:

- `loader.setDRACOLoader(dracoLoader)`
- `loader.setKTX2Loader(ktx2Loader)`

Use those only when the asset pipeline requires them.

### Important note about animation

`resource.animations` contains animation clips, but playback wiring should be treated as a separate animation workflow.

Do not blindly port three.js-style animation snippets such as `mixer.clipAction(...)` without checking the current t3d animation API.

## `DRACOLoader`

Import from:

- `t3d/addons/loaders/DRACOLoader.js`

Use it when glTF assets require `KHR_draco_mesh_compression`.

Typical setup shape:

```javascript
import { DRACOLoader } from 't3d/addons/loaders/DRACOLoader.js';

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('./libs/draco/');
```

Useful methods:

- `setDecoderPath(path)`
- `setDecoderConfig(config)`
- `setWorkerLimit(count)`
- `preload()`

Remember that Draco setup is not needed for every glTF file.

## `KTX2Loader`

Import from:

- `t3d/addons/loaders/KTX2Loader.js`

Use it when the project needs KTX2 / Basis support in a glTF or shared texture-loading pipeline.

Important setup rule:

- call `detectSupport(renderer)` before trying to load KTX2 assets

Typical setup shape:

```javascript
import { KTX2Loader } from 't3d/addons/loaders/KTX2Loader.js';

const ktx2Loader = new KTX2Loader();
ktx2Loader.setTranscoderPath('./libs/basis/');
ktx2Loader.detectSupport(renderer);
```

Useful methods:

- `setTranscoderPath(path)`
- `setWorkerLimit(count)`
- `detectSupport(renderer)`
- `dispose()`

## `KTX2TextureLoader`

Import from:

- `t3d/addons/loaders/KTX2Loader.js`

Use `KTX2TextureLoader` when the user wants to load a standalone `.ktx2` file directly into a `Texture2D`.

```javascript
import { KTX2TextureLoader } from 't3d/addons/loaders/KTX2Loader.js';

const loader = new KTX2TextureLoader();
loader.setTranscoderPath('./libs/basis/');
loader.detectSupport(renderer);

loader.load('./texture.ktx2', texture => {
  material.diffuseMap = texture;
});
```

This is the more direct choice for standalone KTX2 textures. Keep `KTX2Loader` as the lower-level/shared setup class and glTF integration hook.

## `Texture2DLoader`

Import from:

- `t3d/addons/loaders/Texture2DLoader.js`

This is the basic callback-style loader for ordinary textures.

```javascript
import { Texture2DLoader } from 't3d/addons/loaders/Texture2DLoader.js';

const loader = new Texture2DLoader();

loader.load('./texture.png', texture => {
  material.diffuseMap = texture;
});
```

### Important note

`Texture2DLoader` updates the texture version internally after the image is attached.

That means a normal "load then assign" workflow does not need a manual `texture.version++` step.

## `TextureCubeLoader`

Import from:

- `t3d/addons/loaders/TextureCubeLoader.js`

Use it when the user needs a cubemap texture for environment lighting or material env maps.

```javascript
import { TextureCubeLoader } from 't3d/addons/loaders/TextureCubeLoader.js';

const loader = new TextureCubeLoader();

loader.load([
  'posx.jpg', 'negx.jpg',
  'posy.jpg', 'negy.jpg',
  'posz.jpg', 'negz.jpg'
], cubeTexture => {
  scene.environment = cubeTexture;
});
```

### Important note

In the current t3d core, `scene.environment` is a stable scene-level entry point.

Do not assume a three.js-style `scene.background` workflow exists in exactly the same way unless the runtime has been checked.

## Practical Rules

- Start with the simplest loader that matches the asset type.
- Add Draco and KTX2 support only when the asset pipeline requires them.
- Prefer Promise style for `GLTFLoader`, but callback style for the basic texture loaders.
- Keep loader examples focused on asset ingestion first; animation playback, post-processing, or material specialization can be explained separately.

## Cross References

- Read `material-guide.md` when the loader result needs to be assigned to `diffuseMap`, `envMap`, or other material slots.
- Read `threejs-migration-pitfalls.md` when the user is mixing three.js loader assumptions into a t3d workflow.
