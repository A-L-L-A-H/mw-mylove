import type { HTMLAttributes } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export type KanbanCardItem = {
    id: string;
    title: string;
    detail?: string;
    badge?: string;
    actionLabel?: string;
};
export type KanbanColumn = {
    id: string;
    title: string;
    count?: number;
    cards?: readonly KanbanCardItem[];
    emptyState?: string;
};
export type KanbanBoardProps = HTMLAttributes<HTMLDivElement> & {
    columns: readonly KanbanColumn[];
    onCardAction?: (cardId: string, columnId: string) => void;
    onCardMove?: (cardId: string, fromColumnId: string, toColumnId: string) => void;
    fx?: PixelFxProp;
};
export declare function KanbanBoard({ columns, onCardAction, fx, className, ...rest }: KanbanBoardProps): import("react").JSX.Element;
