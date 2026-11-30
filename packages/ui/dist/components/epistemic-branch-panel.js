"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from "./button.js";
import { Badge } from "./badge.js";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
const BRANCH_OPTIONS = [
    {
        id: "preserve-unknown",
        label: "Preserve unknown gap",
        detail: "Keep missing facts explicit until verified by a primary witness.",
    },
    {
        id: "mark-draft",
        label: "Mark working draft",
        detail: "Flag the panel as tentative while waiting for editorial sign-off.",
    },
    {
        id: "request-source",
        label: "Request primary source",
        detail: "Attach a verification ticket before publishing.",
    },
];
export function EpistemicBranchPanel({ selectedBranch, gapCount, onSelectBranch, fx = "auto", className = "", }) {
    const pfx = useComponentPixelFx({
        kind: "epistemic-branch-panel",
        fx,
        placement: "background",
    });
    return (_jsxs("section", { className: cn("mw-ui-epistemic-branch", className), ...pfx.dataAttributes, ...pfx.handlers, style: {
            position: "relative",
            overflow: "hidden",
            display: "grid",
            gap: "0.75rem",
            padding: "1rem",
            border: "2px solid var(--mw-border-strong)",
            background: "var(--mw-surface-muted)",
        }, children: [pfx.layer, _jsxs("div", { style: {
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.5rem",
                }, children: [_jsx("strong", { style: { fontSize: "0.95rem" }, children: "Epistemic Branch Decision" }), _jsxs(Badge, { variant: gapCount > 0 ? "warning" : "success", size: "sm", children: [gapCount, " open ", gapCount === 1 ? "gap" : "gaps"] })] }), _jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: "0.5rem" }, children: BRANCH_OPTIONS.map((option) => (_jsx(Button, { size: "sm", variant: selectedBranch === option.id ? "magenta" : "outline", "aria-pressed": selectedBranch === option.id, onClick: () => onSelectBranch(option.id), children: option.label }, option.id))) }), _jsx("p", { style: { margin: 0, fontSize: "0.82rem", color: "var(--mw-muted-foreground)" }, children: BRANCH_OPTIONS.find((b) => b.id === selectedBranch)?.detail })] }));
}





