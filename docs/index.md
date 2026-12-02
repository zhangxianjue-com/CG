---
title: CG · 图形学学习笔记
---

> C++ 基础 → 数学与 GLM → 光栅化 / 光线追踪 → GPU 实时渲染 → Unreal → 自研引擎整合

![学习路线流程图](/diagrams/01-roadmap/learning-path.svg)

1. **阶段 0 · C++ 基础与工具链**：语言（数据类型 · 语句 · OOP · 模块化）+ 编辑器 · 编译器 · CMake · vcpkg——笔记在 [002-cpp](/notes/002-cpp/coding/compiler)。
2. **阶段 1 · 数学基础与 GLM**：坐标系 · 三角函数 · 向量与矩阵，用 GLM 写代码验证——笔记在 [001-theory/math](/notes/001-theory/math)。
3. **阶段 2 · 光栅化 / 光线追踪（并行）**：2a 软件光栅化（tinyrenderer：三角形填充 · Z-buffer · 纹理 · 着色）；2b CPU 光线追踪（RT in One Weekend：光线求交 · 材质 · 相机 → PPM）。先跑通一条出图，另一条作对照。
4. **阶段 3 · GPU 实时渲染**：OpenGL（learnopengl）：图形管线 · Shader · 光照 · 模型加载。
5. **阶段 4 · Unreal 引擎**：先概念实战、再源码进阶，分八步：
   1. **引擎上手**：Epic Games Launcher 安装 UE5 → 编辑器基础操作（视口导航 · 关卡/内容浏览器）→ 跑通官方示例项目。
   2. **材质系统**：材质编辑器（节点式着色器）· 材质实例/参数集 · PBR 基础（金属度/粗糙度）。
   3. **蓝图**：可视化脚本——变量/事件图/函数，先纯蓝图做小交互。
   4. **后处理与渲染管线**：后处理体积（Bloom · 景深 · 色调映射）· 延迟渲染概念 · Lumen/Nanite 初识。
   5. **C++ 开发**：UE 的 C++ 工作流——UCLASS/UPROPERTY 宏 · .Build.cs 模块 · UBT 编译 · 蓝图与 C++ 混合（BlueprintNativeEvent）。
   6. **实战产出**：材质 + 蓝图 + C++ 做一个可玩小场景（第三人称漫游 / 小游戏）。
   7. **源码阅读前置**：C++ 高级特性（模板 · 宏 · 多线程）→ 反射系统（UCLASS/UPROPERTY · GC · UHT 代码生成）。
   8. **源码阅读路线**：Gameplay（Actor 生命周期）→ Core（UObject · 容器 · 模块）→ Renderer（RDG · RHI · Shader 变体），问题驱动、不通读。
6. **阶段 5 · 进阶：自研引擎整合**：光栅化 + 光线追踪双后端对照渲染——本项目的最终目标。

节奏：每阶段先读笔记 → 写 demo 验证 → 能看见结果再进入下一阶段。各阶段 demo 按编号在 demos/ 下推进。
