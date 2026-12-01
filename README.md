# Document Flow Plugin

The function of this plugin is to stitch multiple documents (blocks) in the same page for easy viewing.

## Open a document flow via topbar menu

After enabling the plugin, click the icon in the top bar and select the desired rule to generate a document flow.

1. Child document

    Click it to stitch the currently opened document and its child-documents into a document stream.

2. Document backlinks

    Click to open all backlinks to the current document.

3. Document Mentions

    Click to open all backlinks to the current document.

4. SQL Query

    - Click it, enter sql statement in the popup window, and then stitch the query blocks into a document stream (similar to embedding blocks).
    - Notice: The number of results is limited by SiYuan's configuration, you can use `LIMIT` in the SQL statement to bypass this limit.

5. JS Query

    - Allows configuration of rules to execute JavaScript code and return an array of Block IDs
    - JavaScript code can use two `api` variables
      - `kits`: Provides interfaces for communication with the backend
      - `fetchPost`: SiYuan plugin API
    ```ts
    interface IKits {
        // async request backend api
        request: (url: string, data: any) => Promise<any>,
        // async, fetch sql backend api, input sql code
        sql: (code: string) => Promise<Block[]>,
        // async, input condition after 'where' in sql
        where: (where: string) => Promise<Block[]>,
        // async, query backlink of block
        backlink: (id: BlockId) => Promise<Block[]>,
        // async, query block of attribute <name>
        attr: (name: string, val?: string, valMatch: '=' | 'like' = '=') => Promise<Block[]>,
        //Get current active document id
        activeDoc: () => DocumentID,
        b2id: (b: Block | Block[]) => BlockID | BlockID[]
    }

1. Custom ID

    Click it, enter multiple block IDs in the popup window, the IDs can be separated by space, `\n`, `\t`, `,`, the blocks corresponding to these IDs will be stitched together into a document stream.

2. Offspring document

    Add documents from a specific document tree. The input accepts either `<id>` or `<id>:<depth>`:

    - `<id>` keeps the existing behavior and traverses all levels.
    - `<id>:0` includes only the root document.
    - `<id>:N` includes the root and its first N levels; the root is level 0. For example, `20240101120000-abcdefg:2`.

    The depth must be a non-negative integer. A leading zero is normalized (`<id>:02` becomes `<id>:2`), and empty, negative or decimal suffixes are rejected. Because the depth is part of the input, it is preserved in saved rules and shared links, and editing the value re-fetches the flow. Document APIs always receive the plain ID only.

> The toolbar "Sort" button offers three criteria (fetch order / title across all docs / title among siblings) and two directions (ascending / descending), sharing one state with the "Reverse" button. Switching only reorders the current list without re-running the fetch rule; title sorting queries document info additionally. The choice is stored in the rule config and reapplied on reload.
>
> "Title among siblings" only preserves direct parent-child relationships present in the current result: a parent always stays before its children, no ancestors are fetched and no extra documents are added. If a parent is absent from the result, its child becomes an independent root in the title ordering.

## Open a document flow via block menu

1. Clicking on a menu of an SQL embedd block, open the SQL query in the document flow.

2. Clicking on a document block menu, open these in a document flow:

    - The backlinks of the document
    - The child document
    - The offspring document

## Inside the document stream

1. Hover over the top of the document stream to bring up the toolbar.

    - Jump: Open the outline of the current document stream and jump to the specified position
    - Reload: Reload the current Doc-flow
    - Reverse: Flip the current sort direction, using the same reorder path as "Sort"
    - Sort: Choose a criterion (fetch order / title across all docs / title among siblings) and a direction (ascending / descending)
    - Edit: Manually change the values within the current Doc-flow rules (such as SQL statements, parent document ID, etc.)
    - More Config: See "Doc-flow Configuration"
    - Naming Tab: Name the current document stream.
    - Save Rule: save the rules of the current document flow
    - Copy Link: See "Hyperlinks"

2. Click the breadcrumb of each document to open the corresponding document.

3. Click on the icon to the left of the document breadcrumbs to collapse the document and save resources

![Outline](./asset/outline.png)

## Doc-flow Configuration

Each document flow page has a corresponding configuration rule that controls the display behavior of the document flow.

You can configure the default rule in the global configuration of the plugin, or configure an independent rule for the current document flow on the document flow page.

Basic rules are as follows:

- Scroll Mode
  - Enabled: Single document fixed height, scroll to load its internal content, can save memory resources when a single document is relatively large
  - Disabled: Load all document content (similar to Logseq), may cause performance issues when loading a large number of documents simultaneously
- Display Collapse Bar
- Display Title
- Read-only Mode
- **Dynamic Loading**
  - Documents in the document flow are dynamically loaded as you scroll up and down, can save memory resources when there are many documents
- Dynamic Loading Capacity
  - The maximum number of documents loaded at once during dynamic loading
- Dynamic Loading Increment
  - When dynamic loading is enabled, how many more documents are loaded each time you scroll to the edge (up/down)

> For example: If there are 10 sub-documents below a certain document, and we have enabled dynamic loading and set the capacity and increment to 5 and 3 respectively; when opening the document flow for the first time, documents 1 to 5 will be displayed; when we scroll to the 5th document, documents 4 to 8 will be dynamically loaded and displayed.


## Hyperlinks

This plugin supports quickly opening the corresponding document flow in SiYuan through a hyperlink format. The basic format is as follows:

```
siyuan://plugins/sy-docs-flow/open-rule?ruleType=xxx&ruleInput=xxx
```

In actual use, it only takes two steps:

1. On the document flow tab page, click the "Copy Link" button, and the hyperlink (in markdown format) of the current document flow will be copied to the clipboard.
2. Paste the hyperlink in the editor and click to open the corresponding document flow.

