# Helpers Guide

Use this reference when the user wants simple visual helpers for orientation, debugging, or scene setup.

## Core Mental Model

Most helpers in `t3d/addons/objects/...` are ordinary scene objects built on top of `Geometry`, `LineMaterial`, and `Mesh`.

That means:

- add them to the scene like other objects
- position or rotate them like other objects
- dispose them if they are temporary debug objects and you remove them during runtime

## Most Useful Fundamentals Helpers

For fundamentals, the most important helpers are:

- `GridHelper`
- `AxisHelper`

These are enough for most "is my scene oriented correctly?" and "where is the origin?" questions.

## `GridHelper`

Import from:

- `t3d/addons/objects/GridHelper.js`

Use it for:

- ground-plane orientation
- scale reference
- camera navigation sanity checks

```javascript
import { GridHelper } from 't3d/addons/objects/GridHelper.js';

const grid = new GridHelper(100, 10, 0x888888, 0x444444);
scene.add(grid);
```

### Constructor shape

`new GridHelper(size, divisions, color1, color2)`

Mental model:

- `size` controls the total width and depth
- `divisions` controls how many cells the grid is split into
- `color1` highlights the center lines
- `color2` colors the other lines

## `AxisHelper`

Import from:

- `t3d/addons/objects/AxisHelper.js`

Use it for:

- checking world orientation
- checking local transform direction
- making the origin visually obvious

```javascript
import { AxisHelper } from 't3d/addons/objects/AxisHelper.js';

const axis = new AxisHelper(5);
scene.add(axis);
```

### Constructor shape

`new AxisHelper(size)`

The default axis colors follow the usual convention:

- X axis: red
- Y axis: green
- Z axis: blue

### Updating colors

`AxisHelper` also exposes:

- `axis.setColors(xColor, yColor, zColor)`

When colors are changed this way, the helper updates its internal color buffer for you.

## Practical Rules

- Add a `GridHelper` when the user is struggling with scale, floor orientation, or camera navigation.
- Add an `AxisHelper` when the user is struggling with origin or axis direction.
- Keep helper examples small. They should clarify the scene, not become the scene.
- If the user only needs interactive camera control, the main `Quick Start` in `SKILL.md` already covers `OrbitControls`, so this guide does not duplicate it.

## Cross References

- Read `renderer-flow.md` if the helper appears not to update because the scene update sequence is missing.
- Read `threejs-migration-pitfalls.md` if the user is assuming helper APIs or render behavior transfer directly from three.js.
