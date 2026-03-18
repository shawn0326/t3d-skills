# Renderer Flow

Use this reference when the user asks why t3d needs multiple scene update calls before rendering, or when a scene exists but the frame is blank, stale, or inconsistent.

## Standard Frame Order

For the common visible render path, keep this order:

1. Update object transforms with `scene.updateMatrix()`.
2. Update camera-dependent render state with `scene.updateRenderStates(camera)`.
3. Collect visible objects and lights with `scene.updateRenderQueue(camera)`.
4. Draw with `renderer.renderScene(scene, camera, renderTarget)`.

Treat this as the default baseline unless the user is intentionally building a lower-level or custom pipeline.

## What Each Step Does

### `scene.updateMatrix()`

Use this step to propagate transform changes through the scene graph.

- Apply local transform changes to world matrices.
- Make sure camera and object positions are up to date before visibility and rendering work begins.
- Run this after changing object transforms, parenting, or camera placement.

If this step is skipped, the renderer may work with stale world transforms.

### `scene.updateRenderStates(camera)`

Use this step to prepare scene and camera render state.

- Update scene-level render data.
- Update camera-specific render state for the current camera.
- Prepare the state object that later rendering work consumes.

This step does not collect visible meshes by itself. It prepares the state used by later collection and drawing.

### `scene.updateRenderQueue(camera)`

Use this step to traverse the scene and collect what should render.

- Traverse the scene graph from the scene root.
- Collect visible meshes into the render queue.
- Collect light data for the current render state.
- Optionally update skeleton-related data as part of collection.

This is the stage that turns a scene graph into renderable work for the current camera.

### `renderer.renderScene(scene, camera, renderTarget)`

Use this step to execute the actual draw pass.

- Bind the render target.
- Clear buffers according to render target settings.
- Consume the prepared render state and render queue.
- Upload uniforms, bind materials and geometry, and issue draw calls.

The renderer expects the scene and queue preparation to already be done. Do not treat `renderScene(...)` as a catch-all update step.

## Mental Model

Think of the frame in three phases:

1. Scene graph preparation
2. Render state and queue preparation
3. GPU drawing

t3d keeps these phases explicit. That explicitness is useful for control and performance, but it also means missing one step can break the frame.

## Common Failure Patterns

### Blank frame after moving objects or camera

Check whether `scene.updateMatrix()` ran before rendering. If transforms changed but matrices were not refreshed, the camera or object may still be evaluated in the wrong place.

### Scene exists but visible objects never appear

Check whether `scene.updateRenderQueue(camera)` ran. Without queue collection, visible objects and light data are not prepared for the renderer.

### Lighting or visibility feels stale

Check that both `scene.updateRenderStates(camera)` and `scene.updateRenderQueue(camera)` ran for the active camera in the current frame.

### User wants to optimize by removing update calls

Treat that as an advanced change. Start from the full baseline flow first, then optimize intentionally after the scene works correctly.

## Comparison With three.js

Do not assume the three.js pattern maps one-to-one.

- three.js often feels more implicit at the top-level render call.
- t3d makes scene preparation and queue preparation more explicit.
- Ported code that only swaps `renderer.render(...)` to t3d often misses required prep steps.

When helping with migration, explicitly verify the t3d frame order instead of only checking materials, geometry, or camera parameters.
