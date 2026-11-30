/**
 * 自定义 ::: tree 容器（markdown-it 块级规则）
 *
 * 语法与 ::: details 一致，内容是 Markdown 嵌套列表，用字符
 * ├── / │ / └── 逐行渲染成与文本树逐字符一致的树状结构：
 *
 *   ::: tree
 *
 *   - VS Code（轻量代码编辑器）
 *     - 安装下载: https://code.visualstudio.com/
 *     - 配置开发环境
 *       - C++ 开发环境
 *   - END
 *
 *   :::
 *
 * 渲染结果：
 *
 *   VS Code（轻量代码编辑器）
 *   ├── 安装下载: https://code.visualstudio.com/
 *   ├── 配置开发环境
 *   │   └── C++ 开发环境
 *   └── END
 *
 * 规则：
 * - 第一个顶层列表项 = 根标题（加粗、无连接符）
 * - 其余顶层项及其子项逐行输出：祖先前缀（│   / 空格）+ ├── 或 └── + 标签
 *   （连接线是真实字符，不使用 CSS 伪元素/边框拼装）
 * - 缩进表示层级：以最小非零缩进为一级（兼容 2 空格 / 4 空格风格）
 * - 空列表项（单独一个 -）直接忽略，不渲染空行
 * - END 是树尾的特殊标记：不参与 index 序号，无论写在哪个层级都提为
 *   第一级、排在最后（└── END）
 * - 标签支持行内 Markdown，裸 URL 自动转成可点击链接
 *
 * 参数（可选，写在 ::: tree 后面，空格分隔，顺序随意）：
 * - color：按层级配色（根标题 + 分支按深度递进，连接线/标签/链接同色）
 * - index：自动编号——第一级（根标题）不需要序号，从二级开始：
 *          1. / 2. …，1-1. / 1-2. …，1-1-1. …
 *          END 标记不受序号影响
 *
 *   ::: tree color index
 *
 *   - 根标题
 *     - 子项一
 *     - 子项二
 *
 *   :::
 *
 * 样式见 .vitepress/theme/style.css，注册见 .vitepress/config.mts。
 */
// 注：不用 import type MarkdownIt from "markdown-it" —— vitepress 内置的
// MarkdownIt 类型与 @types/markdown-it 不兼容，md 参数用 any 避开类型冲突。

interface TreeItem {
  depth: number;
  label: string;
  children: TreeItem[];
}

/** END 是树尾的特殊标记：不参与 index 序号，固定第一级 */
function isEndLabel(label: string): boolean {
  return label.trim().toUpperCase() === "END";
}

/** 把 ::: tree 里的 Markdown 列表解析成嵌套结构：返回根标题 + 分支节点 */
function parseTree(content: string): { root: string; items: TreeItem[] } {
  const flat: { indent: number; label: string }[] = [];

  for (const raw of content.split(/\r?\n/)) {
    const line = raw.trimEnd();
    if (!line.trim()) continue;
    const m = line.match(/^(\s*)[-*+](?:\s+(.*))?$/);
    if (!m) continue;
    const label = (m[2] ?? "").trim();
    if (!label) continue; // 空列表项忽略，不渲染空行
    flat.push({ indent: m[1].length, label });
  }
  if (flat.length === 0) return { root: "", items: [] };

  // 先减去公共基础缩进（容器整体缩进时，如嵌在列表项里），
  // 再以最小非零缩进为一级（兼容 2 空格 / 4 空格缩进风格）
  const base = Math.min(...flat.map((it) => it.indent));
  const positives = flat.map((it) => it.indent - base).filter((n) => n > 0);
  const step = positives.length > 0 ? Math.min(...positives) : 2;

  // 扁平列表按深度压栈构建嵌套树
  const roots: TreeItem[] = [];
  const stack: TreeItem[] = [];
  for (const it of flat) {
    const depth = Math.round((it.indent - base) / step) + 1;
    while (stack.length > 0 && stack[stack.length - 1].depth >= depth) stack.pop();
    const node: TreeItem = { depth, label: it.label, children: [] };
    if (stack.length > 0) stack[stack.length - 1].children.push(node);
    else roots.push(node);
    stack.push(node);
  }

  // 第一个顶层项 = 根标题；其余顶层项与其子项组成分支树
  const [rootNode, ...rest] = roots;

  // END 是特殊标记：无论写在哪个层级，都提为第一级并排到最后，
  // 不参与 index 序号（见 renderLines 的 numberLabel）
  const endNodes: TreeItem[] = [];
  const hoistEnd = (list: TreeItem[]): TreeItem[] =>
    list
      .filter((node) => {
        if (isEndLabel(node.label)) {
          endNodes.push(node);
          return false;
        }
        return true;
      })
      .map((node) => ({ ...node, children: hoistEnd(node.children) }));

  const items = [...hoistEnd(rootNode.children), ...hoistEnd(rest)];
  items.push(...endNodes);
  return { root: rootNode.label, items };
}

/** 标签渲染为行内 HTML；裸 URL 自动包成 <> 链接 */
function renderLabel(label: string, md: any): string {
  const linked = label.replace(/https?:\/\/[^\s<>"'（）()]+/g, (url) => {
    const clean = url.replace(/[.,;:!?。，；：！？)]+$/, "");
    return `<${clean}>${url.slice(clean.length)}`;
  });
  return md.renderInline(linked);
}

/** ::: tree 的可选参数 */
interface TreeOptions {
  color: boolean;
  index: boolean;
}

/**
 * 逐行生成树：每行 = 祖先前缀（│   / 空格）+ ├── / └── + [序号] + 标签
 * path 是当前节点的编号路径（如 [2, 1] 渲染成 "2-1."），从根标题往下逐层累积。
 */
function renderLines(
  items: TreeItem[],
  prefix: string,
  path: number[],
  opts: TreeOptions,
  md: any
): string {
  return items
    .map((it, i) => {
      const isLast = i === items.length - 1;
      const branch = isLast ? "└── " : "├── ";
      const childPrefix = prefix + (isLast ? "    " : "│   ");
      const num = [...path, i + 1];
      const children =
        it.children.length > 0
          ? renderLines(it.children, childPrefix, num, opts, md)
          : "";
      // 前缀空格必须输出成 &nbsp;：VitePress 构建默认启用 HTML 压缩，
      // 模板文本里的连续普通空格会被折叠成一个，导致 │ 列错位
      const linePrefix = (prefix + branch).replace(/ /g, "&nbsp;");
      // 序号从二级开始：根标题下的第一层即 "1."、"1-1."、"1-1-1."
      // END 是特殊标记，不参与序号
      const numberLabel =
        opts.index && !isEndLabel(it.label) ? `${num.join("-")}. ` : "";
      // 深度 class 供 color 参数按层级配色（超过 5 层复用第 5 层颜色）
      const depthClass = ` tree-line--d${Math.min(num.length, 5)}`;
      return (
        `<div class="tree-line${depthClass}"><span class="tree-branch">${linePrefix}</span>` +
        `${numberLabel}${renderLabel(it.label, md)}</div>${children}`
      );
    })
    .join("");
}

/** 块级规则：认领 ::: tree ... ::: 并整体产出树状 HTML */
const treeRule = (
  state: any,
  startLine: number,
  endLine: number,
  silent: boolean
): boolean => {
  // 注意：不能用 state.getLines()——vitepress 内置 markdown-it 的实现
  // 返回空串，这里用标准写法（bMarks + tShift）取行内容
  const pos = state.bMarks[startLine] + state.tShift[startLine];
  const max = state.eMarks[startLine];
  const m = state.src.slice(pos, max).trim().match(/^:::\s*(\S+)(.*)$/);
  if (!m || m[1] !== "tree") return false;
  // ::: tree 后面的可选参数：color / index（空格分隔，顺序随意）
  const flags = new Set(m[2].trim().split(/\s+/).filter(Boolean));

  // 收集内容直到 :::（或 ::: tree）闭合。
  // 注意 vitepress 内置 markdown-it 的 bMarks 语义与标准版不同：
  // 这里 bMarks = 行首（含缩进），首个非空格字符 = bMarks + tShift。
  // 不能用 bMarks - sCount（会越过行首探进上一行）也不能用
  // bMarks + tShift（会剥掉缩进、丢掉列表层级信息）。
  let nextLine = startLine + 1;
  let content = "";
  for (; nextLine < endLine; nextLine++) {
    const line = state.src.slice(state.bMarks[nextLine], state.eMarks[nextLine]).trimEnd();
    if (line.trim() === ":::" || /^:::\s*tree\s*$/.test(line.trim())) break;
    content += (content ? "\n" : "") + line;
  }
  if (nextLine >= endLine) return false; // 未闭合，退回普通段落渲染

  if (silent) return true;

  const token = state.push("tree_block", "div", 0);
  token.block = true;
  token.content = content;
  token.map = [startLine, nextLine + 1];
  token.meta = {
    color: flags.has("color"),
    index: flags.has("index"),
  } satisfies TreeOptions;
  state.line = nextLine + 1;
  return true;
};

export function treePlugin(md: any): void {
  md.block.ruler.before("fence", "tree_block", treeRule, {
    alt: ["paragraph", "reference", "blockquote", "list"],
  });
  md.renderer.rules.tree_block = (tokens: any[], idx: number): string => {
    const token = tokens[idx];
    const { root, items } = parseTree(token.content);
    const opts: TreeOptions = token.meta ?? { color: false, index: false };
    const cls = "tree-block" + (opts.color ? " tree-block--color" : "");
    let html = `<div class="${cls}">`;
    if (root) html += `<div class="tree-root">${renderLabel(root, md)}</div>`;
    html += renderLines(items, "", [], opts, md) + "</div>";
    return html;
  };
}
