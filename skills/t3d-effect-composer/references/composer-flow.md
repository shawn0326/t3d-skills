# Composer Flow

Use this file when the user needs to understand how `EffectComposer` and `DefaultEffectComposer` fit into the render lifecycle.

## Core Mental Model

`EffectComposer` is a multi-pass rendering coordinator.

It manages:

- scene-related intermediate buffers
- effect registration and execution order
- temporary render target swapping between effects
- final output to the provided render target

The main render call is:

```javascript
effectComposer.render(renderer, scene, camera, target);
```

## What `DefaultEffectComposer` Adds

`DefaultEffectComposer` extends `EffectComposer` and pre-registers a common set of built-in effects.

This includes effects such as:

- `SSAO`
- `SSR`
- `ColorCorrection`
- `DOF`
- `Bloom`
- `Glow`
- `FXAA`
- `ChromaticAberration`
- `Vignetting`
- `Film`

Important:

- the effects are registered for you
- they are also turned off by default

So a newly created `DefaultEffectComposer` does not automatically produce visible post-processing unless you enable one or more effects.

## Effect Registration

`EffectComposer` uses name-based effect registration:

```javascript
effectComposer.addEffect('ColorCorrection', new ColorCorrectionEffect(), 2);
```

You can read the effect back later:

```javascript
const colorCorrection = effectComposer.getEffect('ColorCorrection');
colorCorrection.active = true;
```

The third argument is the execution order weight:

- smaller values run earlier
- larger values run later

## Effect Activation

An `Effect` instance has an `active` flag.

```javascript
const bloom = effectComposer.getEffect('Bloom');
if (bloom) {
  bloom.active = true;
}
```

If no effects are active, the composer can fall back to a simpler scene path depending on the current scene and composer state.

## Buffer Dependencies

Effects can declare buffer dependencies.

That means an effect may require one or more intermediate scene buffers such as:

- `SceneBuffer`
- `GBuffer`
- mark-related buffers

The composer only renders the buffers needed by currently active effects.

This is why some effects need more setup than a simple full-screen color adjustment.

## Per-Object Effects

Some effects work on marked objects rather than the whole image.

Typical pattern:

```javascript
mesh.effects = { Glow: 1 };
```

This tells the composer that the object participates in the named effect, often with an effect-specific weight.

## Recommended Decision Rule

Use `DefaultEffectComposer` when:

- you want the built-in effect set
- you want a fast path to bloom, FXAA, SSAO, SSR, or similar built-in effects

Use `EffectComposer` when:

- you want a narrow custom set of effects
- you are adding custom buffers
- you are adding custom effects
- you want closer control over pipeline composition
