把你自己角色的 3D 模型放在这个文件夹。

推荐流程：照片 → AI 生成 3D 卡通风格定妆图 → 图生 3D（Tripo3D / Meshy / 混元3D）
或找建模师建模 → 绑定（骨骼 + 单独眼球 + 表情 blendshape）→ 导出 GLB / VRM。

要求：
- 格式：.glb 或 .vrm（带骨骼、眼球独立、表情用 blendshape）
- 尺寸：单位统一，正面朝向 +Z，脚/底在原点或居中
- 面数：个人站建议 ≤ 10 万面，贴图 ≤ 4K，整体体积尽量 ≤ 10MB

放好后，在 src/components/Character3D.jsx 里用 GLTFLoader / three-vrm 加载替换占位头即可
（沿用现有的「鼠标 → 目标点 → 眼球 look-at + 头部旋转」逻辑）。详见 README。
