---
title: "VS Code 编辑器"
---

> VS Code 是轻量级的代码编辑器，自己组装插件，从而，支持各种开发环境。

# Markmap 知识体系

::: tree color index

- VS Code（轻量代码编辑器）
  - 安装
    - 下载地址: https://code.visualstudio.com/
    - 安装插件
  - 配置文件
    - tasks.json 任务配置文件（把终端命令注册成 VS Code 任务）
    - launch.json 调试配置文件
  - 配置开发环境
    - C++ 开发环境
- END

:::

# FAQ 常见问题

## 安装 VS Code

1. 如何安装 VS Code 编辑器？

   ::: details 查看答案
   1. **① 下载**：官网 https://code.visualstudio.com/ 下载 Windows 版安装包。
   2. **② 安装**：运行安装器 → 同意协议 → 选安装位置 →「选择附加任务」勾上 **「添加到 PATH」**（重启终端后生效）。

      ![VS Code 安装器勾选附加任务](/diagrams/01-cpp/vscode-installer.svg)

   3. **③ 启动**：，双击【桌面快捷方式】启动即可。

   :::

2. 如何安装 VS Code 插件？

   ::: details 查看答案
   插件（扩展 Extension）是 VS Code 的能力来源——编辑器本体只带基础编辑，中文界面、C/C++ 支持、主题等都靠插件拼装（这也是它「轻量」的原因）。
   1. **① 打开扩展市场**：按 `Ctrl+Shift+X`，或点左侧活动栏的方块图标，切到扩展视图。
   2. **② 搜索并安装**：搜索框输入插件名 → 选中结果 → 点「安装」（Install）。常用两个：
      - **Chinese (Simplified) Language Pack**：搜 `Chinese`，安装后界面变中文（语言包需重启生效）
      - **C/C++**（ms-vscode.cpptools）：搜 `C++`，提供自动补全与调试支持
   3. **③ 重启生效**：大部分插件装完即用；语言包装好后右下角会弹「Change Language and Restart」提示，点它重启 VS Code 即可。
   4. **④ 卸载 / 禁用**：扩展视图中右键插件 → Uninstall（卸载）或 Disable（仅禁用，可随时恢复）。

   :::

## 配置文件

1. 如何配置 tasks.json（任务配置文件）？

   ::: details 查看答案
   `tasks.json` 是**任务配置文件**：把要在终端里敲的命令（如 `cl /EHsc main.cpp`）注册成 VS Code 任务，之后按 `Ctrl+Shift+B` 一键编译。文件放在项目根目录的 `.vscode/tasks.json`（工作区级，随项目一起保存）。
   1. **① 创建文件**：项目根目录新建 `.vscode` 文件夹 → 里面新建 `tasks.json`；

   2. **② 写入配置**（用 cl 编译 main.cpp 的最小示例）：

      ```json
      {
        "version": "2.0.0",
        "tasks": [
          {
            "label": "编译 main.cpp",
            "type": "shell",
            "command": "cl",
            "args": ["/EHsc", "main.cpp"],
            "group": { "kind": "build", "isDefault": true },
            "problemMatcher": "$msCompile"
          }
        ]
      }
      ```

      - `label`：任务名——launch.json 的 `preLaunchTask` 靠它引用本任务
      - `type: "shell"`：经 shell 执行命令（能正常继承系统环境变量）
      - `command` / `args`：实际执行的命令与参数，等价于终端里敲 `cl /EHsc main.cpp`
      - `group`：`kind: "build"` + `isDefault: true` 声明为默认构建任务，绑定 `Ctrl+Shift+B`
      - `problemMatcher: "$msCompile"`：解析 MSVC 编译输出，把错误/警告列到「问题」面板，双击错误跳到源码对应行

   3. **③ 使用任务**：按 `Ctrl+Shift+B` 直接编译；或在终端面板运行 Terminal → Run Task → 选「编译 main.cpp」。以后改完代码按一次快捷键就重新生成 `main.exe`，不用再手敲命令。

   ⚠️ `cl` 需要 MSVC 环境——按下方「如何配置 C++ 开发环境？」第 ② 步配置终端 profile 后，正常启动 VS Code 也能直接使用 `cl`。
   :::

2. 如何配置 launch.json（调试配置文件）？

   ::: details 查看答案
   `launch.json` 是**调试配置文件**：定义按 `F5` 时用哪个调试器、启动哪个程序、传什么参数。配合 tasks.json 的 `preLaunchTask`，实现「F5 → 自动编译 → 启动调试」的闭环。
   1. **① 前置准备**：装好 C/C++ 扩展（ms-vscode.cpptools，提供 MSVC 调试器 `cppvsdbg`）；tasks.json 中已有编译任务「编译 main.cpp」。

   2. **② 创建文件**：按 `Ctrl+Shift+D` 打开 Run and Debug 面板 → 点「create a launch.json file」→ 选「C++ (Windows)」，会在 `.vscode/launch.json` 生成模板；也可手动新建该文件。

   3. **③ 写入配置**：

      ```json
      {
        "version": "0.2.0",
        "configurations": [
          {
            "name": "调试 main.exe（MSVC）",
            "type": "cppvsdbg",
            "request": "launch",
            "program": "${workspaceFolder}/main.exe",
            "args": [],
            "cwd": "${workspaceFolder}",
            "preLaunchTask": "编译 main.cpp"
          }
        ]
      }
      ```

      - `name`：调试配置名，显示在 Run and Debug 面板的下拉框
      - `type: "cppvsdbg"`：Windows 上调试 MSVC 编译产物的调试器类型（MinGW 用 `cppdbg`）
      - `request: "launch"`：启动新进程并调试（`attach` 则附加到已在运行的进程）
      - `program`：要调试的 exe 路径，`${workspaceFolder}` 表示项目根目录
      - `args` / `cwd`：传给程序的命令行参数、程序运行时的工作目录（影响用相对路径读文件）
      - `preLaunchTask`：「编译 main.cpp」必须与 tasks.json 的 `label` **完全一致**——F5 时先自动编译，编译成功才启动调试

   4. **④ 打断点调试**：在 `main.cpp` 行号左侧单击打红点 → `F5` 启动 → 自动编译并停在断点；`F10` 逐过程 / `F11` 逐语句单步，左侧面板查看变量与调用堆栈。改完代码再按 `F5`，自动重新编译后再进调试。
      :::

## 配置开发环境

1. 如何配置 C++ 开发环境？

   ::: details 查看答案
   从零到能一键编译、断点调试并输出 `.exe`，共 7 步：**安装环境 → 配置终端 → 创建项目 → 编写代码 → 一键编译（tasks.json）→ F5 调试（launch.json）→ 输出 .exe**。
   1. **① 安装环境**：安装「Visual Studio Installer」→ 勾选工作负载「使用 C++ 的桌面开发」（自带 MSVC 工具集 `cl` 与 Windows SDK）→ 安装；VS Code 扩展市场安装 **C/C++** 扩展（ms-vscode.cpptools，提供自动补全与 `cppvsdbg` 调试器）。

      ![VS Code 装扩展并继承 MSVC 环境](/diagrams/01-cpp/vscode-install.svg)

   2. **② 配置终端（一次性，免去每次从 Developer Command Prompt 启动）**：`cl` 不在系统 PATH，平时靠 `vcvars64.bat` 注入 MSVC 环境变量（PATH、INCLUDE、LIB）。把集成终端配成自动执行该脚本的 profile，之后正常启动 VS Code 即可：
      - `Ctrl+Shift+P` →「Preferences: Open User Settings (JSON)」→ 加入（已有设置则合并这两项）：

      ```json
      {
        "terminal.integrated.profiles.windows": {
          "VS 2026 Dev": {
            "path": "cmd.exe",
            "args": ["/k", "D:\\Apps\\VS\\App\\VC\\Auxiliary\\Build\\vcvars64.bat"]
          }
        },
        "terminal.integrated.defaultProfile.windows": "VS 2026 Dev"
      }
      ```

      - 新建终端即带 MSVC 环境，`cl` 直接可用。路径找法：命令行运行下面这条（`vswhere.exe` 不在 PATH，必须写完整路径），得到 VS 安装目录后，脚本在 `<安装目录>\VC\Auxiliary\Build\vcvars64.bat`：

      ```cmd
      "C:\Program Files (x86)\Microsoft Visual Studio\Installer\vswhere.exe" -latest -property installationPath
      ```

      本机输出 `D:\Apps\VS\App`，所以脚本路径就是 `D:\Apps\VS\App\VC\Auxiliary\Build\vcvars64.bat`。

   3. **③ 创建项目**：VS Code 没有项目模板，以文件夹为单位——新建 `hello-cpp` 文件夹 → 菜单 File → Open Folder 打开 → 新建文件 `main.cpp`。

      ![新建文件夹与 main.cpp](/diagrams/01-cpp/vscode-new-project.svg)

   4. **④ 编写代码**：在 `main.cpp` 里写第一个程序，`std::cout` 打印一行；C/C++ 扩展提供自动补全。

      ```c++
      #include <iostream>

      int main()
      {
          std::cout << "hello world" << std::endl;
          std::cin.get();
          return 0;
      }
      ```

   5. **⑤ 配置 tasks.json（一键编译）**：项目根目录新建 `.vscode/tasks.json`，把编译命令注册成任务：

      ```json
      {
        "version": "2.0.0",
        "tasks": [
          {
            "label": "编译 main.cpp",
            "type": "shell",
            "command": "call D:\\Apps\\VS\\App\\VC\\Auxiliary\\Build\\vcvars64.bat && cl /EHsc main.cpp",
            "options": {
              "shell": {
                "executable": "cmd.exe",
                "args": ["/d", "/c"]
              }
            },
            "group": { "kind": "build", "isDefault": true },
            "problemMatcher": "$msCompile"
          }
        ]
      }
      ```

      `Ctrl+Shift+B` 一键编译 → 生成 `main.exe`；

      ![集成终端编译运行](/diagrams/01-cpp/vscode-run.svg)

   6. **⑥ 配置 launch.json（F5 调试）**：项目根目录新建 `.vscode/launch.json`，`preLaunchTask` 引用上一步的任务名，实现「F5 → 自动编译 → 启动调试」：

      ```json
      {
        "version": "0.2.0",
        "configurations": [
          {
            "name": "调试 main.exe（MSVC）",
            "type": "cppvsdbg",
            "request": "launch",
            "program": "${workspaceFolder}/main.exe",
            "cwd": "${workspaceFolder}",
            "preLaunchTask": "编译 main.cpp"
          }
        ]
      }
      ```

      行号左侧单击打红点 → `F5` 停在断点；`F10` 逐过程 / `F11` 逐语句单步，左侧面板查看变量与调用堆栈。字段详解见上方「配置文件」章节。

   7. **⑦ 手动编译与输出 .exe**：也可以不建任务，直接在集成终端敲 `cl /EHsc main.cpp` 编译；`cl` 默认在文件夹里生成与源文件同名的 `main.exe`，双击即可运行，改名用 `cl /EHsc /Fe:app.exe main.cpp`。

      ![编译产物 main.exe](/diagrams/01-cpp/vscode-build-exe.svg)

   :::
