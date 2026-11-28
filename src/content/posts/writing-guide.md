---
title: 写作语法速查
published: 2026-11-28
description: Fuwari 主题支持的 Markdown 扩展语法，写文章时忘了就翻这篇。
tags: [Markdown, 写作, 工具]
category: 工具
draft: false
---

写给自己看的速查表。Fuwari 在标准 Markdown 之上加了不少东西，隔几周不写就会忘。

## 文章头部（Frontmatter）

每篇文章开头必须有这一段，用 `---` 包起来：

````markdown
---
title: 文章标题
published: 2026-11-28
updated: 2026-12-01        # 可选，有修改时填
description: 一句话摘要，会显示在列表和搜索结果里
image: ''                  # 可选，封面图
tags: [标签1, 标签2]
category: 分类名
draft: false               # true = 草稿，不发布
lang: ''                   # 可选，单独指定本文语言
---
````

`category` 决定文章归到哪个分类，`tags` 是标签。分类只有一个，标签可以多个。

## 代码块

基础用法，加上语言名就有高亮：

````markdown
```python
print("hello")
```
````

**带文件名标题**：

````markdown
```js title="app.js"
console.log(1)
```
````

**显示行号**：

````markdown
```python showLineNumbers
def f():
    return 1
```
````

**高亮指定行**（花括号里写行号，支持区间）：

````markdown
```js {1, 4, 7-8}
```
````

**标记新增 / 删除的行**：

````markdown
```js del={2} ins={3-4}
```
````

**去掉窗口边框**（适合贴命令输出）：

````markdown
```sh frame="none"
```
````

## 提示块

五种类型：`note` `tip` `important` `warning` `caution`

```markdown
:::note
需要留意但不必紧张的信息
:::

:::tip
能让事情做得更顺的小技巧
:::

:::important
关键信息，不看会出错
:::

:::warning
有风险，需要立刻注意
:::

:::caution
可能导致负面后果
:::
```

**自定义标题**，在中括号里写：

```markdown
:::note[我自己的标题]
内容
:::
```

也支持 GitHub 的原生写法：

```markdown
> [!TIP]
> 这样写也认
```

## GitHub 仓库卡片

会实时拉取仓库信息，显示成一张卡片：

```markdown
::github{repo="saicaca/fuwari"}
```

## 数学公式

行内公式用单个美元符号，独立公式用双美元符号：

```markdown
质能方程 $E = mc^2$ 就是这个意思。

$$
\int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}
$$
```

## 图片

放 `src/content/posts/` 下的同名文件夹里，用相对路径引用：

```markdown
![图片说明](./图片名.png)
```

或者放 `public/` 下，用绝对路径 `/图片名.png`。

## 目录

文章右侧的目录是**自动生成**的，不用手动写。想控制层级就在 `src/config.ts` 里改 `toc.depth`。

## 顺手记几条排版习惯

- 中文段落之间空一行，但**句子里中英文之间加空格**读起来更舒服
- 一级标题（`#`）留给文章标题，正文从二级（`##`）开始
- 代码块一定标语言名，不然没高亮也不好看
- 摘要（`description`）别超过 80 字，列表里显示不全
