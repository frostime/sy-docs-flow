## [v0.15.1] 文档流插件 | Docs Flow

- 修复插件清单缺少 `readme.default` 导致社区集市无法更新。

Fix the missing `readme.default` manifest field that blocked the community bazaar update.

## [v0.15.0] 文档流插件 | Docs Flow

- 文档树输入支持 `<id>:<depth>`，可限制遍历层数；不填深度时仍显示全部层级。
- 新增全局标题和同层标题排序，与逆序按钮共用方向，排序选择可随规则保存。
- 查询文档列表期间暂时禁用排序和逆序，避免新查询结果被丢弃。

- Document-tree inputs now accept `<id>:<depth>` to limit traversal depth. A plain ID still includes all levels.
- Added global and sibling title sorting, sharing direction with Reverse. Sorting preferences can be saved with the rule.
- Sorting and Reverse are temporarily disabled while fetching the document list so new query results are not discarded.

## [v0.12.0] 文档流插件 | Docs Flow

本次更新后，文档流内可以显示所有文档的大纲，并支持通过大纲进行跳转。

This update enables the outline display for all documents in the document flow and supports navigation through the outline.

[](https://cdn.jsdelivr.net/gh/frostime/sy-docs-flow/asset/outline.png)

