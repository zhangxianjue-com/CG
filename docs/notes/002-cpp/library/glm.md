---
title: "GLM 数学库"
---

# Markmap 知识体系

::: tree color index

- glm 数学库
  - 安装
    - GitHub 源码地址: https://github.com/g-truc/glm
    - 使用
      - Visual Studio 代码编辑器
      - VS Code 代码编辑器
  - 头文件 `#include <glm/glm.hpp>`
  - 数据类型与运算
    - Scalar 标量（C++ 提供的基础数据类型）
    - Trigonometric Function 三角函数
      - sinθ = 对边/斜边（假设斜边为 1，sinθ = 对边长度）
      - cosθ = 邻边/斜边（假设斜边为 1，cosθ = 邻边长度）
    - Vector 向量
      - 向量类型
        - vec2 二维向量(x, y)
        - vec3 三维向量(x, y, z)
        - vec4 四维向量(x, y, z, w)
      - 向量运算
        - add-subtract 加减
        - scale 缩放
        - dot 点乘
        - cross 叉乘
        - length 计算向量长度
        - normalize 计算向量方向
- End

:::

# FAQ 常见问题

## 使用 GLM

1. 在 Visual Studio 代码编辑器中，如何使用 `glm` 第三方库？

   ::: details 查看答案

   #### 1. **手动配置 VS 项目属性（.sln 项目）**：

   下载库源码/预编译包 → 项目右键「属性」→ 左侧 C/C++ → 常规 →「附加包含目录」填头文件路径。头文件库（如 glm）只加包含目录即可；预编译静态库还要加「链接器 → 常规 → 附加库目录」和「链接器 → 输入 → 附加依赖项」（.lib 文件名）。注意左上角「配置」下拉：Debug / Release、x86 / x64 要分别配。

   ![项目属性页配置附加包含目录](/diagrams/002-cpp/vs-include-dir.svg)

   #### 2. 编码：

   ```C++
   #include <iostream>
   #include <glm/glm.hpp>

   int main()
   {
      glm::vec3 v1(1.0f, 2.0f, 3.0f);
      std::cout << "v1 = (" << v1.x << ", " << v1.y << ", " << v1.z << ")\n";
      return 0;
   }
   ```

   :::

2. 在 VS Code 代码编辑器中，如何使用 `glm` 第三方库？

   ::: details 查看答案

   工程用 **CMake** 定义（配置一次自动拉取 glm），日常测试代码用 **Code Runner** 一键运行——两者配合，不用每次手动编译再双击 exe。

   #### 1. 工程目录（三个文件）：

   ```
   hello-glm/
   ├── CMakeLists.txt              # 工程定义：拉取并链接 glm
   ├── main.cpp                    # 你的代码
   └── .vscode/
       ├── settings.json           # Code Runner 配置：单文件编译时找到 glm
       └── c_cpp_properties.json   # IntelliSense 配置：找到 MSVC 系统头文件
   ```

   #### 2. CMakeLists.txt（FetchContent 自动拉取 glm）：

   ```cmake
   cmake_minimum_required(VERSION 3.24)
   project(hello-glm LANGUAGES CXX)

   include(FetchContent)
   FetchContent_Declare(glm
     GIT_REPOSITORY https://github.com/g-truc/glm
     GIT_TAG 1.0.3)
   FetchContent_MakeAvailable(glm)

   add_executable(hello-glm main.cpp)
   target_link_libraries(hello-glm PRIVATE glm::glm)
   ```

   #### 3. `.vscode/settings.json`（Code Runner 单文件编译）：

   ```json
   {
     "code-runner.executorMap": {
       "cpp": "cd $dir && cl /nologo /EHsc /std:c++20 /utf-8 /I build\\_deps\\glm-src $fileName /Fe:$fileNameWithoutExt.exe && .\\$fileNameWithoutExt.exe"
     }
   }
   ```

   关键在 `/I build\_deps\glm-src`——告诉 cl 去哪找 glm 头文件（CMake FetchContent 的下载位置），所以要先做第 4 步让它把 glm 拉下来。

   #### 4. 一次性准备（下载 glm）：

   ```bash
   cmake -B build          # 配置：自动 clone glm 到 build/_deps/glm-src
   cmake --build build     # 正式构建：产出 build/Debug/hello-glm.exe
   ```

   #### 5. 日常开发（测试代码时用 Code Runner）：
   - `Ctrl+Alt+N`（或右上角 ▶）：改完代码一键编译运行，结果显示在终端
   - `Ctrl+Alt+M`：停止运行

   正式出包/交付时再走 `cmake --build build`，两者产物互不干扰。

   #### 6. 编码：

   ```c++
   #include <iostream>
   #include <glm/glm.hpp>

   int main()
   {
      glm::vec3 v1(1.0f, 2.0f, 3.0f);
      std::cout << "v1 = (" << v1.x << ", " << v1.y << ", " << v1.z << ")\n";
      std::cin.get();  // 等按一下回车再退出
      return 0;
   }
   ```

   ⚠️ 前置：VS Code 终端已配「VS 2026 Dev」profile（`cl` 环境）；Code Runner 只能运行、不能断点调试，查 bug 用 F5。

   #### 7. IntelliSense 报「无法打开 源 文件 "iostream"」（代码能跑，编辑器飘红）：

   现象：`Ctrl+Alt+N` 能正常编译运行，但编辑器里 `#include <iostream>`、`#include <glm/glm.hpp>` 下画红色波浪线，提示 `C/C++(1696)`。原因是 **C/C++ 扩展的 IntelliSense 没有配置编译器**，查不到 MSVC 系统标头——它和 Code Runner 调用的 `cl` 编译环境是两套东西，所以「运行没问题，提示有问题」。

   新建 `.vscode/c_cpp_properties.json`（或 `Ctrl+Shift+P` →「C/C++: Edit Configurations (JSON)」）：

   ```json
   {
     "configurations": [
       {
         "name": "Win32",
         "includePath": ["${workspaceFolder}/**", "${workspaceFolder}/build/_deps/glm-src"],
         "defines": ["_UNICODE", "UNICODE"],
         "windowsSdkVersion": "10.0.26100.0",
         "compilerPath": "D:/Apps/VS/App/VC/Tools/MSVC/14.52.37025/bin/Hostx64/x64/cl.exe",
         "cStandard": "c17",
         "cppStandard": "c++20",
         "intelliSenseMode": "windows-msvc-x64"
       }
     ],
     "version": 4
   }
   ```

   - `compilerPath`：指向 MSVC 的 `cl.exe`，扩展会向它查询系统头文件路径（`iostream` 等）。找法：在带 `cl` 环境的终端执行 `where cl`；路径里的 `14.52.37025` 是工具链版本号，VS 更新后要同步改
   - `windowsSdkVersion`：本机 Windows SDK 版本（`C:\Program Files (x86)\Windows Kits\10\Include` 下的目录名）
   - `includePath`：加了 glm 源码目录（FetchContent 的下载位置），否则 `<glm/glm.hpp>` 同样飘红
   - `cppStandard`：与 Code Runner 的 `/std:c++20` 保持一致

   保存后波浪线仍在：`Ctrl+Shift+P` →「C/C++: Reset IntelliSense Database」（或重载窗口）。其他 demo 目录复制这份文件、按需改 `includePath` 即可。
   :::

## Trigonometric Function 三角函数

1. 已知角度 θ，如何计算角度 θ 对应的单位圆上`P 点`的 xy 坐标？—— `P(cosθ, sinθ)`

   ::: details 查看答案

   #### 1. 原理图：

   ![角度 θ 对应的圆上点的 xy 坐标](/diagrams/002-cpp/glm-sin-cos.svg)

   #### 2. 编码：

   ```c++
   #include <iostream>
   #include <glm/glm.hpp>

   int main()
   {
       // ① 角度 → 弧度（GLM 三角函数只认弧度）
       float theta = glm::radians(30.0f);   // 30° → 0.5236 弧度

       // ② 计算单位圆上的点 P(cosθ, sinθ)
       glm::vec2 P(glm::cos(theta), glm::sin(theta));

       // 输出：vec2(0.866025, 0.500000)
       std::cout << "P: (" << P.x << ", " << P.y << ")" << std::endl;

       std::cin.get();  // 等按一下回车再退出
       return 0;
   }
   ```

   :::

## Vector 向量

1. 如何声明二维、三维、四维向量？

   ::: details 查看答案

   ```c++
   #include <iostream>
   #include <glm/glm.hpp>

   int main()
   {
       glm::vec2 v2(1.0f, 2.0f);             // 二维：x, y
       glm::vec3 v3(1.0f, 2.0f, 3.0f);       // 三维：x, y, z
       glm::vec4 v4(1.0f, 2.0f, 3.0f, 4.0f); // 四维：x, y, z, w

       std::cout << "v2 = (" << v2.x << ", " << v2.y << ")\n";
       std::cout << "v3 = (" << v3.x << ", " << v3.y << ", " << v3.z << ")\n";
       std::cout << "v4 = (" << v4.x << ", " << v4.y << ", " << v4.z << ", " << v4.w << ")\n";
       return 0;
   }
   ```

   输出：

   ```
   v2 = (1, 2)
   v3 = (1, 2, 3)
   v4 = (1, 2, 3, 4)
   ```

   :::
