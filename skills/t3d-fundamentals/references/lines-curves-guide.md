# Lines And Curves Guide

Use this reference when the user needs curve math, path sampling, route-like strips, tube meshes, or line-style geometry built from points.

## Core Mental Model

t3d's line and path workflow has two main layers:

1. curve math under `t3d/addons/math/curves/...`
2. geometry builders under `t3d/addons/geometries/builders/...`

The usual path is:

1. create points
2. build a `CurvePath2` or `CurvePath3`
3. sample or frame the path
4. feed the result into a builder such as `TubeBuilder` or `RouteBuilder`
5. assemble a `Geometry` from the returned raw arrays

## Curve Classes

Useful curve exports include:

- `LineCurve2`
- `LineCurve3`
- `QuadraticBezierCurve2`
- `QuadraticBezierCurve3`
- `CubicBezierCurve2`
- `CubicBezierCurve3`
- `CurvePath2`
- `CurvePath3`
- `CurveUtils`

You can import many of them from:

- `t3d/addons/math/curves/Curves.js`

## Choosing The Right Curve Tool

- Use `LineCurve2` or `LineCurve3` for one straight segment.
- Use `QuadraticBezierCurve2` or `QuadraticBezierCurve3` for one controlled bend.
- Use `CubicBezierCurve2` or `CubicBezierCurve3` when the user needs more control over the bend shape.
- Use `CurvePath2` or `CurvePath3` when multiple connected segments must behave like one path.

## `CurvePath2` And `CurvePath3`

These path classes are the most useful general building blocks for route and tube workflows.

Important methods from the current source:

- `setPolylines(points, options)`
- `setSmoothCurves(points, options)`
- `setBeveledCurves(points, options)`
- `getPoints(divisions)`

### `setSmoothCurves(...)`

Use when:

- the path should pass through all input points
- the user wants a smoother cubic-Bezier-like path

Key option:

- `smooth`

If `smooth` is `0`, the path falls back to a polyline.

### `setBeveledCurves(...)`

Use when:

- the path should keep a more path-like shape around corners
- the user wants rounded corners instead of a fully smoothed spline

Key options:

- `bevelRadius`
- `close`

`CurvePath3.setFromPoints()` is deprecated in favor of `setBeveledCurves(...)`.

## `CurvePath3.computeFrames(...)`

`TubeBuilder` and `RouteBuilder` both expect path frames, not just raw points.

That means the normal 3D path workflow is:

```javascript
const path = new CurvePath3();
path.setBeveledCurves(points, {
  bevelRadius: 0.5,
  close: false
});

const frames = path.computeFrames({
  divisions: 12,
  frenet: true,
  fixLine: true,
  close: false
});
```

Important options:

- `up`
- `divisions`
- `frenet`
- `fixLine`
- `close`

The returned `frames` object includes arrays such as:

- `points`
- `tangents`
- `normals`
- `binormals`
- `bisectors`
- `lengths`
- `widthScales`
- `sharps`

## `TubeBuilder`

Import from:

- `t3d/addons/geometries/builders/TubeBuilder.js`

Use for:

- pipes
- cables
- ropes
- tunnels
- curve-following cylindrical meshes

Key options from the current source:

- `radius`
- `radialSegments`
- `startRad`
- `generateStartCap`
- `generateEndCap`

Example:

```javascript
import * as t3d from 't3d';
import { CurvePath3 } from 't3d/addons/math/curves/Curves.js';
import { TubeBuilder } from 't3d/addons/geometries/builders/TubeBuilder.js';

const path = new CurvePath3();
path.setSmoothCurves(points, { smooth: 0.25 });

const frames = path.computeFrames({ divisions: 24 });
const data = TubeBuilder.getGeometryData(frames, {
  radius: 0.15,
  radialSegments: 12,
  generateStartCap: true,
  generateEndCap: true
});

const geometry = new t3d.Geometry();
geometry.setIndex(new t3d.Attribute(new t3d.Buffer(new Uint16Array(data.indices), 1)));
geometry.addAttribute('a_Position', new t3d.Attribute(new t3d.Buffer(new Float32Array(data.positions), 3)));
geometry.addAttribute('a_Normal', new t3d.Attribute(new t3d.Buffer(new Float32Array(data.normals), 3)));
geometry.addAttribute('a_Uv', new t3d.Attribute(new t3d.Buffer(new Float32Array(data.uvs), 2)));
```

## `RouteBuilder`

Import from:

- `t3d/addons/geometries/builders/RouteBuilder.js`

Use for:

- path strips
- roads
- arrows
- minimap routes
- lane and route overlays

Key options from the current source:

- `width`
- `arrow`
- `side`
- `sharp`

`side` supports:

- `both`
- `left`
- `right`

Example:

```javascript
const frames = path.computeFrames({ divisions: 24 });
const data = RouteBuilder.getGeometryData(frames, {
  width: 0.4,
  arrow: true,
  side: 'both',
  sharp: false
});
```

## Ordinary Line Strips Without Builders

If the user only needs a visible line through sampled points, a full route or tube mesh is not necessary.

You can build a simple line-strip mesh:

```javascript
const geometry = new t3d.Geometry();
geometry.addAttribute(
  'a_Position',
  new t3d.Attribute(new t3d.Buffer(new Float32Array(vertices), 3))
);

const material = new t3d.BasicMaterial();
material.drawMode = t3d.DRAW_MODE.LINE_STRIP;
material.diffuse.setHex(0xffffff);
```

This is a good fit for:

- debug paths
- spline previews
- sampled-curve visualization

## `InstancedLine`

If the user needs a more specialized line object rather than a builder-generated strip or tube, also check:

- `t3d/addons/objects/InstancedLine.js`

Use it when:

- the line should stay a line-oriented object rather than becoming a tube mesh
- the user needs a more advanced repeated-line workflow

Do not teach it before the simpler line-strip, route, and tube patterns unless the task clearly needs it.

## Useful Curve Helpers

`CurveUtils` provides helper generators and math utilities that are useful when the user needs path data before building geometry.

One example already used in the package examples is:

- `CurveUtils.hilbert3D(...)`

Teach `CurveUtils` as a source of helper path data, not as the first stop for ordinary route-building tasks.

## Choosing Between Line, Route, And Tube

- Use a line strip for lightweight path visualization.
- Use `RouteBuilder` for flat strips, arrows, and road-like ribbons.
- Use `TubeBuilder` for round volume around a path.

## Common Mistakes

- Passing raw points directly into `TubeBuilder` or `RouteBuilder` instead of computed frames.
- Forgetting to assemble a real `Geometry` from the builder's returned arrays.
- Forgetting to compute bounds after building custom geometry data.
- Using a line strip when the user really needs a shaded surface with width and normals.

## Cross References

- Read `geometry-guide.md` for the shared custom-geometry assembly pattern.
- Read `material-guide.md` when the line or route appearance is really a material-selection question.
