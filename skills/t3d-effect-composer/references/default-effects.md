# Default Effects

Use this file when choosing built-in effects from `DefaultEffectComposer`.

## Built-In Registration Order

According to the current source, `DefaultEffectComposer` registers these effects in order:

1. `SSAO` - 0
2. `SSR` - 1
3. `ColorCorrection` - 2
4. `DOF` - 3
5. `Bloom` - 4
6. `InnerGlow` - 10
7. `Glow` - 11
8. `SoftGlow` - 12
9. `Tailing` - 13
10. `RadialTailing` - 14
11. `Ghosting` - 15
12. `FXAA` - 101
13. `ChromaticAberration` - 102
14. `Vignetting` - 103
15. `BlurEdge` - 104
16. `Film` - 105

After registration, all of them are set to `active = false`.

## Good First Choices

For a first working demo:

- `Bloom`
- `FXAA`
- `ColorCorrection`

These are usually easier to validate visually than effects that depend on more scene data or special object marks.

## Effects That Often Need More Care

- `SSAO`
- `SSR`
- `DOF`
- `Glow`
- `InnerGlow`
- `SoftGlow`
- `Ghosting`

These are more likely to depend on:

- scene buffers
- geometry or depth information
- marked objects
- more careful tuning

## Typical Enable Pattern

```javascript
const bloom = effectComposer.getEffect('Bloom');
if (bloom) {
  bloom.active = true;
}
```

Then tune effect-specific properties on the returned instance.

## Practical Guidance

- Turn on one effect first.
- Confirm that the composer path is working.
- Then layer in additional effects one at a time.
- If the visual result disappears after enabling a new effect, disable it again and inspect that effect's setup rather than assuming the entire composer is broken.
