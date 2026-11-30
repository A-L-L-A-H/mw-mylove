"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from "react";
import { Button } from "./button.js";
import { Badge } from "./badge.js";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
const levelVariant = {
    debug: "default",
    info: "cyan",
    warn: "warning",
    error: "destructive",
};
export function LogConsole({ title = "Log Console", description, entries, copyStatus = "idle", emptyMessage = "No diagnostic log entries match the active filter.", loading = false, onRefresh, onClear, onCopyForAi, onToggleTerminal, fx = "auto", className = "", }) {
    const [levelFilter, setLevelFilter] = useState("all");
    const [terminalMode, setTerminalMode] = useState(false);
    const pfx = useComponentPixelFx({
        kind: "log-console",
        fx,
        placement: "background",
    });
    const visibleEntries = useMemo(() => levelFilter === "all"
        ? entries
        : entries.filter((entry) => entry.level === levelFilter), [entries, levelFilter]);
    return (_jsxs("section", { className: cn("mw-ui-log-console", className), ...pfx.dataAttributes, ...pfx.handlers, style: {
            position: "relative",
            overflow: "hidden",
            display: "grid",
            gap: "0.75rem",
            padding: "1rem",
            border: "2px solid var(--mw-border-strong)",
            background: terminalMode ? "var(--mw-night-raised)" : "var(--mw-surface)",
            color: terminalMode ? "var(--mw-moon)" : "var(--mw-foreground)",
        }, children: [pfx.layer, _jsxs("header", { style: {
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.5rem",
                }, children: [_jsxs("div", { children: [_jsx("h4", { style: { margin: 0, fontSize: "0.96rem" }, children: title }), description ? (_jsx("small", { style: {
                                    color: terminalMode
                                        ? "color-mix(in srgb, var(--mw-moon) 72%, transparent)"
                                        : "var(--mw-muted-foreground)",
                                }, children: description })) : null] }), _jsxs("div", { style: { display: "flex", flexWrap: "wrap", gap: "0.35rem" }, children: [["all", "info", "warn", "error"].map((level) => (_jsx(Button, { size: "xs", variant: levelFilter === level ? "default" : "outline", onClick: () => setLevelFilter(level), children: level.toUpperCase() }, level))), _jsx(Button, { size: "xs", variant: "outline", onClick: () => setTerminalMode((v) => !v), children: terminalMode ? "Compact view" : "Terminal view" }), onRefresh ? (_jsx(Button, { size: "xs", variant: "outline", onClick: onRefresh, children: "Refresh" })) : null, onClear ? (_jsx(Button, { size: "xs", variant: "outline", onClick: onClear, children: "Clear" })) : null, onCopyForAi ? (_jsx(Button, { size: "xs", variant: "magenta", onClick: () => onCopyForAi(visibleEntries), children: copyStatus === "copied" ? "Copied log" : "Copy for AI" })) : null] })] }), visibleEntries.length === 0 ? (_jsx("p", { style: { margin: 0, fontSize: "0.82rem", opacity: 0.75 }, children: "No diagnostic log entries match the active filter." })) : (_jsx("ul", { style: {
                    listStyle: "none",
                    margin: 0,
                    padding: 0,
                    display: "grid",
                    gap: "0.45rem",
                    fontFamily: "var(--mw-font-mono)",
                    fontSize: "0.78rem",
                }, children: visibleEntries.map((entry) => (_jsxs("li", { style: {
                        padding: "0.5rem 0.65rem",
                        border: "1px solid var(--mw-border)",
                        background: terminalMode
                            ? "color-mix(in srgb, var(--mw-moon) 6%, transparent)"
                            : "var(--mw-surface-muted)",
                        display: "grid",
                        gap: "0.2rem",
                    }, children: [_jsxs("div", { style: {
                                display: "flex",
                                flexWrap: "wrap",
                                alignItems: "center",
                                gap: "0.45rem",
                            }, children: [_jsx(Badge, { size: "sm", variant: levelVariant[entry.level], children: entry.level.toUpperCase() }), _jsx("span", { style: { opacity: 0.72 }, children: entry.source }), _jsx("span", { style: { opacity: 0.6 }, children: entry.timestamp })] }), _jsx("div", { children: entry.message }), entry.detail ? (_jsx("small", { style: { opacity: 0.75 }, children: entry.detail })) : null] }, entry.id))) }))] }));
}





