"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Badge } from "./badge.js";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function StatusBar({ steps, fx = "auto", className = "", }) {
    const pfx = useComponentPixelFx({
        kind: "status-bar",
        fx,
        placement: "background",
    });
    return (_jsxs("ol", { className: cn("mw-ui-status-bar", className), "aria-label": "Workflow status", ...pfx.dataAttributes, ...pfx.handlers, children: [pfx.layer, steps.map((step, index) => {
                const isActive = step.state === "active";
                const isDone = step.state === "done";
                return (_jsxs("li", { className: "mw-ui-status-step", "data-state": step.state, "aria-current": isActive ? "step" : undefined, children: [_jsx("span", { className: "mw-ui-status-step-index", children: isDone ? "✓" : index + 1 }), _jsx("span", { children: step.label }), typeof step.count === "number" ? (_jsx(Badge, { size: "sm", variant: isActive ? "magenta" : "default", children: step.count })) : null] }, step.id));
            })] }));
}





