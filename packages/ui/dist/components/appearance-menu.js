"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Button } from "./button.js";
import { Popover, PopoverContent, PopoverTrigger } from "./popover.js";
import { Switch } from "./switch.js";
import { useTheme } from "../themes/provider.js";
import { useComponentPixelFx } from "../pixelfx.js";
function useOptionalTheme() {
    try {
        return useTheme();
    }
    catch {
        return null;
    }
}
export function AppearanceMenu({ mode: controlledMode, onModeChange, density: controlledDensity, onDensityChange, toggles = [], buttonSize = "icon-sm", buttonVariant = "outline", align = "end", ariaLabel = "Display & theme preferences", fx = "auto", }) {
    const theme = useOptionalTheme();
    const [localMode, setLocalMode] = useState("light");
    const [localDensity, setLocalDensity] = useState("comfortable");
    const activeMode = controlledMode ?? theme?.mode ?? localMode;
    const activeDensity = controlledDensity ?? theme?.density ?? localDensity;
    const handleMode = (next) => {
        if (onModeChange)
            onModeChange(next);
        else if (theme)
            theme.setMode(next);
        else {
            setLocalMode(next);
            if (typeof document !== "undefined") {
                document.documentElement.dataset.theme = next;
                document.documentElement.classList.toggle("dark", next === "dark");
                document.documentElement.classList.toggle("high-contrast", next === "high-contrast");
            }
        }
    };
    const handleDensity = (next) => {
        if (onDensityChange)
            onDensityChange(next);
        else if (theme)
            theme.setDensity(next);
        else {
            setLocalDensity(next);
            if (typeof document !== "undefined") {
                document.documentElement.dataset.density = next;
            }
        }
    };
    const pfx = useComponentPixelFx({
        kind: "appearance-menu",
        fx,
        placement: "background",
    });
    const modes = [
        { id: "light", label: "Light" },
        { id: "dark", label: "Dark" },
        { id: "high-contrast", label: "Contrast" },
    ];
    const densities = [
        { id: "comfortable", label: "Comfort" },
        { id: "compact", label: "Compact" },
    ];
    return (_jsxs(Popover, { ...pfx.dataAttributes, ...pfx.handlers, children: [pfx.layer, _jsx(PopoverTrigger, { asChild: true, children: _jsx(Button, { type: "button", size: buttonSize, variant: buttonVariant, "aria-label": ariaLabel, title: ariaLabel, children: _jsxs("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", "aria-hidden": "true", children: [_jsx("line", { x1: "4", y1: "6", x2: "20", y2: "6" }), _jsx("circle", { cx: "9", cy: "6", r: "2", fill: "currentColor" }), _jsx("line", { x1: "4", y1: "12", x2: "20", y2: "12" }), _jsx("circle", { cx: "15", cy: "12", r: "2", fill: "currentColor" }), _jsx("line", { x1: "4", y1: "18", x2: "20", y2: "18" }), _jsx("circle", { cx: "11", cy: "18", r: "2", fill: "currentColor" })] }) }) }), _jsxs(PopoverContent, { align: align, className: "mw-ui-appearance-popover", children: [_jsxs("div", { children: [_jsx("div", { className: "mw-ui-appearance-heading", children: "Theme" }), _jsx("div", { className: "mw-ui-appearance-grid", "data-cols": "3", children: modes.map((m) => (_jsx(Button, { type: "button", size: "xs", variant: activeMode === m.id ? "default" : "outline", onClick: () => handleMode(m.id), children: m.label }, m.id))) })] }), _jsxs("div", { children: [_jsx("div", { className: "mw-ui-appearance-heading", children: "Density" }), _jsx("div", { className: "mw-ui-appearance-grid", "data-cols": "2", children: densities.map((d) => (_jsx(Button, { type: "button", size: "xs", variant: activeDensity === d.id ? "default" : "outline", onClick: () => handleDensity(d.id), children: d.label }, d.id))) })] }), toggles.length > 0 && (_jsx("div", { className: "mw-ui-appearance-toggles", children: toggles.map((t) => (_jsxs("label", { className: "mw-ui-appearance-toggle", children: [_jsx("span", { children: t.label }), _jsx(Switch, { checked: t.checked, onCheckedChange: t.onChange })] }, t.id))) }))] })] }));
}




