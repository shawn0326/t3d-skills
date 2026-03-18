# Quick Start

Use this file when the user wants the first working example with `t3d-effect-composer`.

## Recommended First Shape

Start from the normal `t3d` scene setup:

- `canvas`
- `webgl2` context
- `WebGLRenderer`
- `ScreenRenderTarget`
- `Scene`
- `Camera`
- visible `Mesh`
- basic light

Then insert the composer between scene preparation and final screen output:

```javascript
import * as t3d from 't3d';
import { DefaultEffectComposer } from 't3d-effect-composer';

const effectComposer = new DefaultEffectComposer(width, height, {
  samplerNumber: Math.min(renderer.capabilities.maxSamples, 5),
  webgl2: renderer.capabilities.version > 1,
  floatColorBuffer: !!renderer.capabilities.getExtension('EXT_color_buffer_float')
});

const bloom = effectComposer.getEffect('Bloom');
if (bloom) {
  bloom.active = true;
}

scene.updateMatrix();
scene.updateRenderStates(camera);
scene.updateRenderQueue(camera);

effectComposer.render(renderer, scene, camera, screenRenderTarget);
```

## Main Difference From Plain T3D

Without post-processing, the visible path is:

```javascript
renderer.renderScene(scene, camera, screenRenderTarget);
```

With `t3d-effect-composer`, the visible path becomes:

```javascript
effectComposer.render(renderer, scene, camera, screenRenderTarget);
```

The scene update calls do not go away.

## Resize Checklist

On resize:

- update camera projection
- resize the `ScreenRenderTarget`
- resize the composer

```javascript
camera.setPerspective(45 / 180 * Math.PI, width / height, 1, 1000);
screenRenderTarget.resize(width, height);
effectComposer.resize(width, height);
```

## Import Guidance

Prefer npm-based imports:

```javascript
import * as t3d from 't3d';
import { DefaultEffectComposer } from 't3d-effect-composer';
```

If the runtime is plain HTML without a bundler, define `importmap` entries for:

- `t3d`
- `t3d/addons/`
- `t3d-effect-composer`

## First Effect Choices

For a first demo, prefer one easy-to-see effect:

- `Bloom`
- `FXAA`
- `ColorCorrection`

Avoid turning on many effects at once until the basic composer path is confirmed to work.
