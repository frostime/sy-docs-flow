/**
 * 文档流排序: 在已拉取的 ID 列表上生成新的展示顺序, 不修改入参.
 * 标题与父子关系通过批量查询取得; 缺失时保留全部 ID 并回报结构化状态.
 */
import { getBlocksByIds } from "@/api";

export type SortStatus = {
    /** 查询到的文档数 */
    found: number;
    /** 结果中的文档总数 */
    total: number;
    /** 未查询到信息的文档数 */
    missing: number;
    /** 排名字段是否完整应用 */
    applied: boolean;
    /** 查询是否失败 */
    failed: boolean;
};

export type SortResult = {
    ids: DocumentId[];
    status: SortStatus;
};

/**
 * 应用排序选择的返回值.
 * applied 为 false 表示结果已被更新的排序或刷新取代, 界面不应再使用该结果.
 */
export type OrderApplyResult = {
    applied: boolean;
    status: SortStatus;
};

const chunkSize = 500;

const fetchBlockMap = async (ids: BlockId[]): Promise<Map<BlockId, Block>> => {
    const map = new Map<BlockId, Block>();
    for (let i = 0; i < ids.length; i += chunkSize) {
        const blocks = await getBlocksByIds(...ids.slice(i, i + chunkSize));
        for (const block of blocks ?? []) {
            map.set(block.id, block);
        }
    }
    return map;
};

const titleOf = (block?: Block) => {
    if (!block) return "";
    return block.content || block.name || block.hpath || "";
};

/** 文档块的父级: 优先 parent_id, 其次从 path 的倒数第二段取 */
const parentOf = (block?: Block): BlockId | null => {
    if (!block) return null;
    if (block.parent_id) return block.parent_id;
    const parts = (block.path ?? "").split("/").filter(Boolean);
    if (parts.length < 2) return null;
    return parts[parts.length - 2].replace(/\.sy$/, "") || null;
};

/**
 * 对规则返回的文档列表应用排序.
 * @param ids 规则返回的原始顺序, 不会被修改
 * @param order 排序依据与方向
 * @param locale 标题比较使用的区域设置, 不传则用运行环境默认
 */
export const applySort = async (
    ids: DocumentId[],
    order: FlowOrder,
    locale?: string
): Promise<SortResult> => {
    const source = ids ?? [];
    const total = source.length;
    const status: SortStatus = { found: 0, total, missing: 0, applied: true, failed: false };
    const sign = order.dir === "desc" ? -1 : 1;
    const originalIndex = new Map<BlockId, number>(source.map((id, index) => [id, index]));

    if (order.by === "fetch") {
        const result = [...source];
        if (sign < 0) result.reverse();
        return { ids: result, status };
    }

    let blocks: Map<BlockId, Block>;
    try {
        blocks = await fetchBlockMap(source);
    } catch (e) {
        status.applied = false;
        status.failed = true;
        status.missing = total;
        console.warn("[sy-docs-flow] 排序查询失败", e);
        return { ids: [...source], status };
    }

    const missing = source.filter(id => !blocks.has(id));
    status.found = blocks.size;
    status.missing = missing.length;
    if (blocks.size === 0) {
        status.applied = false;
        return { ids: [...source], status };
    }
    status.applied = missing.length === 0;

    const comparator = (a: BlockId, b: BlockId) => {
        const byTitle = titleOf(blocks.get(a)).localeCompare(titleOf(blocks.get(b)), locale,
            { numeric: true, sensitivity: "base" });
        if (byTitle !== 0) return sign * byTitle;
        // 标题相同时保留原始列表中的相对顺序
        return (originalIndex.get(a) ?? 0) - (originalIndex.get(b) ?? 0);
    };

    if (order.by === "title") {
        return { ids: [...source].sort(comparator), status };
    }

    // 同层标题: 只使用结果列表中实际存在的直接父子关系
    const idSet = new Set(source);
    const children = new Map<BlockId, BlockId[]>();
    const roots: BlockId[] = [];
    for (const id of source) {
        const parent = parentOf(blocks.get(id));
        if (parent && parent !== id && idSet.has(parent)) {
            if (!children.has(parent)) children.set(parent, []);
            children.get(parent).push(id);
        } else {
            roots.push(id);
        }
    }

    const result: BlockId[] = [];
    const visited = new Set<BlockId>();
    const walk = (id: BlockId) => {
        if (visited.has(id)) return;
        visited.add(id);
        result.push(id);
        const kids = children.get(id) ?? [];
        kids.sort(comparator);
        for (const kid of kids) walk(kid);
    };
    roots.sort(comparator);
    for (const root of roots) walk(root);
    // 防御性兜底: 理论上每个 ID 都已被访问, 这里保证绝不丢文档
    for (const id of source) {
        if (!visited.has(id)) result.push(id);
    }
    return { ids: result, status };
};
