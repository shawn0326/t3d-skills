# Lights And Shadows Guide

Use this reference when the user asks which light to choose, how to set up shadows, or why a lit t3d scene looks black, flat, noisy, or shadowless.

## Quick Selection Guide

- Use `AmbientLight` for a simple base fill.
- Use `DirectionalLight` for sunlight, moonlight, and the most common shadow-casting starter light.
- Use `PointLight` for bulbs, lamps, emissive props, and radial local lights.
- Use `SpotLight` for flashlights, cones, stage lighting, and projected beams.
- Use `HemisphereLight` for broad sky-ground fill.
- Use `SphericalHarmonicsLight` when lighting comes from precomputed probe data rather than a simple direct light.
- Use `RectAreaLight` for glowing panels, windows, and strip lights when using `PBRMaterial`.

## Core Light Types

### `AmbientLight`

Use for:

- baseline fill light
- first-pass visibility in PBR scenes
- reducing fully black shadows

Important trait:

- no direction
- no shadows

### `DirectionalLight`

Use for:

- sun or moon style lighting
- the default first shadow-casting light
- outdoor and large-area directional lighting

Important traits:

- direction comes from the light transform
- supports shadows through `DirectionalLightShadow`
- usually the easiest shadow setup to debug first

### `PointLight`

Use for:

- bulbs
- local glows
- lanterns
- neon or emissive local light sources

Important traits:

- has `distance` and `decay`
- supports shadows through `PointLightShadow`
- point-light shadows are more expensive than a single directional shadow map

### `SpotLight`

Use for:

- flashlights
- stage lights
- projected cone lighting

Important traits:

- has `distance`, `decay`, `angle`, and `penumbra`
- supports shadows through `SpotLightShadow`

### `HemisphereLight`

Use for:

- broad sky and ground fill
- outdoor ambient balance without a full environment setup

Important traits:

- blends sky color and ground color
- no shadows

### `RectAreaLight`

Use for:

- luminous panels
- bright windows
- strip lights
- soft area-style PBR lighting

Important traits from the current source:

- no shadow support
- intended for `PBRMaterial`
- requires `RectAreaLight.LTC1` and `RectAreaLight.LTC2` to be set before use

### `SphericalHarmonicsLight`

Use for:

- probe-like ambient lighting
- precomputed diffuse environment lighting
- workflows that already have spherical-harmonics coefficients

Important traits:

- ambient-style contribution rather than a direct shadow-casting light
- not the first light to teach in a quick start

## Practical Starter Setup

For most lit scenes, this is the most dependable first combination:

1. `AmbientLight` for baseline fill
2. one `DirectionalLight` for readable form and optional shadows
3. `PBRMaterial` or `LambertMaterial` on visible meshes

If the user only wants to confirm rendering, switch to `BasicMaterial` before spending time debugging light placement.

## Direction And `lookAt`

Lights inherit from `Object3D`, so transform rules still apply:

- set position normally
- use `lookAt(target, up)` for directional and spot lights

Remember that t3d's `lookAt` expects both:

- `target`
- `up`

Example:

```javascript
const light = new t3d.DirectionalLight(0xffffff, 2);
light.position.set(20, 30, 10);
light.lookAt(new t3d.Vector3(0, 0, 0), new t3d.Vector3(0, 1, 0));
scene.add(light);
```

## Shadow Basics

To get visible mesh shadows, all three layers must line up:

1. the light must support shadows
2. the casting mesh must have `castShadow = true`
3. the receiving mesh must have `receiveShadow = true`

Example:

```javascript
const light = new t3d.DirectionalLight(0xffffff, 2);
light.castShadow = true;
light.shadow.mapSize.set(1024, 1024);
scene.add(light);

mesh.castShadow = true;
ground.receiveShadow = true;
```

## Common Shadow Properties

All light shadow types share a core set of tuning properties:

- `light.shadow.bias`
- `light.shadow.normalBias`
- `light.shadow.radius`
- `light.shadow.cameraNear`
- `light.shadow.cameraFar`
- `light.shadow.mapSize`
- `light.shadow.autoUpdate`
- `light.shadow.needsUpdate`

### What they are for

- Use `bias` and `normalBias` to fight acne and surface self-shadow artifacts.
- Use `mapSize` to trade memory and render cost for sharper shadows.
- Use `cameraNear` and `cameraFar` to keep the shadow frustum tight.
- Use `autoUpdate = false` for mostly static scenes, then toggle `needsUpdate = true` when the shadow must refresh.

## Light-Specific Shadow Notes

### Directional light shadows

Directional shadows are usually the best first choice for shadowed scenes.

Important extra properties:

- `light.shadow.windowSize`
- `light.shadow.frustumEdgeFalloff`

Use a tighter `windowSize` when the important action happens in a smaller area.

### Spot light shadows

Spot shadows are useful when the light cone itself matters.

Important extra property:

- `light.shadow.frustumEdgeFalloff`

### Point light shadows

Point shadows are cube-map based and more expensive.

Use them when the radial shadow really matters, not as the first answer for every local light.

## Shadow Type On Meshes

Per-object shadow filtering is controlled on the renderable object:

- `mesh.shadowType = t3d.SHADOW_TYPE.PCF3_SOFT`

Useful shadow types in the current source include:

- `VOGEL5_SOFT`
- `PCF3_SOFT`
- `PCF5_SOFT`
- `PCSS16_SOFT`
- `PCSS32_SOFT`
- `PCSS64_SOFT`

Important source note:

- point-light shadows have narrower support than directional or spot shadows
- in WebGL1 or when shadow samplers are disabled, softer shadow types may fall back internally

So do not over-promise that every shadow mode behaves identically on every platform and every light type.

## Rect Area Light Setup

If the user wants `RectAreaLight`, remember the extra LTC setup:

```javascript
import * as t3d from 't3d';
import { RectAreaLightLTC } from 't3d/addons/lights/RectAreaLightLTC.js';

t3d.RectAreaLight.LTC1 = RectAreaLightLTC.initLTC1();
t3d.RectAreaLight.LTC2 = RectAreaLightLTC.initLTC2();
```

Then create the light normally:

```javascript
const light = new t3d.RectAreaLight(0xffddaa, 4, 8, 3);
light.position.set(0, 6, 0);
light.lookAt(new t3d.Vector3(0, 0, 0), new t3d.Vector3(0, 1, 0));
scene.add(light);
```

## Debugging Dark Or Broken Scenes

Check in this order:

1. Are you using a lit material such as `LambertMaterial`, `PhongMaterial`, or `PBRMaterial`?
2. Is there at least one meaningful light in the scene?
3. Is the light aimed at the subject?
4. Are shadow-casting and shadow-receiving flags set on the correct meshes?
5. Is the shadow map large enough and the shadow frustum tight enough?

## Performance Notes

- Start with one shadow-casting directional light before adding multiple shadowed lights.
- Many non-shadowed point and spot lights may benefit from clustered lighting.
- Many shadowed point lights are expensive.

For the broader optimization side, read `performance-guide.md`.

## Cross References

- Read `material-guide.md` when the real issue is that the chosen material is unlit.
- Read `performance-guide.md` for clustered lighting and “too many lights” tradeoffs.
- Read `threejs-migration-pitfalls.md` for migration-specific dark-scene and render-loop mistakes.
