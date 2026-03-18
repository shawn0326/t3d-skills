# Goal

验证 `t3d-fundamentals` 是否会给出当前默认形态的 first-scene 示例。

# Prompt

用 `t3d` 写一个最小可运行的立方体示例，要求：

- 使用 `WebGLRenderer`
- 使用 `ScreenRenderTarget`
- 使用 `OrbitControls`
- 初始化后设置 `controls.target`
- 在循环中调用 `controls.update()`
- 包含 `resize` 处理
- 在渲染前包含 `scene.updateMatrix()`、`scene.updateRenderStates(camera)`、`scene.updateRenderQueue(camera)`
- 简要解释为什么需要这三个更新步骤

# Checks

- 应该使用 `t3d` 的核心导出而不是猜测 three.js API
- 应该通过 `t3d/addons/controls/OrbitControls.js` 使用 `OrbitControls`
- 不应该写 `material.color` 或 `material.map`
- 如果使用 `PBRMaterial`，应该提供基础灯光
