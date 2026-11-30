import type { PixelFxProp } from "../pixelfx-registry.js";
export type LogConsoleLevel = "info" | "warn" | "error" | "debug";
export type LogConsoleEntry = {
    id: string;
    timestamp: string;
    level: LogConsoleLevel;
    source: string;
    message: string;
    detail?: string;
};
export type LogConsoleProps = {
    title?: string;
    description?: string;
    entries: readonly LogConsoleEntry[];
    copyStatus?: "idle" | "copied" | "error";
    emptyMessage?: string;
    loading?: boolean;
    onRefresh?: () => void;
    onClear?: () => void;
    onCopyForAi?: (visible: readonly LogConsoleEntry[]) => void;
    onToggleTerminal?: (visible: boolean) => void;
    fx?: PixelFxProp;
    className?: string;
};
export declare function LogConsole({ title, description, entries, copyStatus, emptyMessage, loading, onRefresh, onClear, onCopyForAi, onToggleTerminal, fx, className, }: LogConsoleProps): import("react").JSX.Element;
