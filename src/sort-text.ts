/**
 * 排序相关的界面文案.
 * 工具栏与文档流组件共用, 避免两处各维护一份状态到文案的映射.
 */
import { i18n } from "@/utils";
import type { SortStatus } from "@/sort";

const sortDict = (): Record<string, string> => (i18n as any)?.sort ?? {};

/** 取排序段的文案, 缺失时返回空串, 不再回退到中文 */
export const sortText = (key: string): string => sortDict()[key] ?? "";

const byLabelKeys: Record<FlowOrder["by"], string> = {
    fetch: "byFetch",
    title: "byTitle",
    siblingTitle: "bySiblingTitle",
};

/** 排序依据的显示文案 */
export const byLabel = (by: FlowOrder["by"]): string => sortText(byLabelKeys[by]);

/** 排序依据与方向的显示文案, 例如 "全局标题 · 升序" */
export const orderLabel = (order: FlowOrder): string =>
    `${byLabel(order.by)} · ${sortText(order.dir)}`;

/** 把排序结果状态转换为用户可见文案 */
export const sortStatusText = (status: SortStatus): string => {
    if (status.failed) return sortText("queryFailed");
    if (!status.applied && status.found === 0) return sortText("noInfo");
    if (status.missing > 0) {
        return `${sortText("partial")} (${status.found}/${status.total})`;
    }
    return `${sortText("ok")} (${status.total})`;
};
