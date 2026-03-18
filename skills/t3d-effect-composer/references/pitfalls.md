# Pitfalls

Read this file first when a task sounds like a bug report, a blank screen, an effect that does nothing, or a migration from a plain `t3d` render path into composer-based rendering.

## Composer Does Not Replace Scene Updates

Wrong:

```javascript
effectComposer.render(renderer, scene, camera, screenRenderTarget);
```

Correct:

```javascript
scene.updateMatrix();
scene.updateRenderStates(camera);
scene.updateRenderQueue(camera);

effectComposer.render(renderer, scene, camera, screenRenderTarget);
```

## `DefaultEffectComposer` Does Not Auto-Enable Effects

`DefaultEffectComposer` registers the built-in effects for you, but it also turns them off by default.

If the user expects bloom, FXAA, or color correction to appear automatically, explicitly enable the effect:

```javascript
const bloom = effectComposer.getEffect('Bloom');
if (bloom) {
  bloom.active = true;
}
```

## Resize Must Update Both Target And Composer

Do not resize only the camera and canvas.

Also resize:

- `ScreenRenderTarget`
- `EffectComposer`

## Import The Composer From Its Own Package

Do not assume composer classes are part of the `t3d` package.

Prefer:

```javascript
import { EffectComposer, DefaultEffectComposer } from 't3d-effect-composer';
```

Also prefer npm installation for both packages:

```bash
npm install t3d t3d-effect-composer
```

## Plain HTML Needs Matching `importmap` Entries

If the runtime is plain HTML without a bundler, define `importmap` entries for:

- `t3d`
- `t3d/addons/`
- `t3d-effect-composer`

Do not mix bare package imports in one file with unresolved relative imports in another.

## Marked Effects Need Object Marks

Effects such as glow-style per-object effects may need meshes to be marked.

Typical pattern:

```javascript
mesh.effects = { Glow: 1 };
```

If no relevant objects are marked, the effect may appear to do nothing even though the composer is otherwise working.

## Start With One Visible Effect

When debugging, do not enable many effects at once.

Prefer:

- `Bloom`
- `FXAA`
- `ColorCorrection`

First confirm the composer output path, then add heavier effects such as `SSAO`, `SSR`, or object-mark effects.
