"use client";
import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useState, } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
const CommandContext = createContext({ query: "", setQuery: () => { } });
export function Command({ className, defaultValue: _defaultValue, shouldFilter: _shouldFilter, fx = "auto", children, ...props }) {
    const [query, setQuery] = useState("");
    const pfx = useComponentPixelFx({
        kind: "command",
        fx,
        placement: "background",
    });
    return (_jsx(CommandContext.Provider, { value: { query, setQuery }, children: _jsxs("div", { className: cn("mw-ui-command", className), ...pfx.dataAttributes, ...pfx.handlers, ...props, children: [pfx.layer, children] }) }));
}
export function CommandInput({ className, onChange, onValueChange, ...props }) {
    const { query, setQuery } = useContext(CommandContext);
    return (_jsx("input", { type: "search", value: query, onChange: (e) => {
            setQuery(e.target.value);
            onValueChange?.(e.target.value);
            onChange?.(e);
        }, className: cn("mw-ui-input mw-ui-command-input", className), ...props }));
}
export function CommandList({ className, children, ...props }) {
    return (_jsx("div", { role: "listbox", className: cn("mw-ui-command-list", className), ...props, children: children }));
}
export function CommandEmpty({ children }) {
    const { query } = useContext(CommandContext);
    if (!query.trim())
        return null;
    return _jsx("p", { className: "mw-ui-command-empty", children: children });
}
export function CommandGroup({ heading, children, }) {
    return (_jsxs("div", { role: "group", "aria-label": heading, className: "mw-ui-command-group", children: [heading ? _jsx("div", { className: "mw-ui-dropdown-label", children: heading }) : null, _jsx("div", { className: "mw-ui-command-group-items", children: children })] }));
}
export function CommandItem({ onSelect, value: _value, className, children, ...props }) {
    const { query } = useContext(CommandContext);
    const text = typeof children === "string"
        ? children
        : Array.isArray(children)
            ? children.map((c) => (typeof c === "string" ? c : "")).join(" ")
            : "";
    if (query.trim() && text && !text.toLowerCase().includes(query.trim().toLowerCase())) {
        return null;
    }
    return (_jsx("button", { type: "button", role: "option", className: cn("mw-ui-dropdown-item mw-ui-command-item", className), onClick: () => onSelect?.(), ...props, children: children }));
}
export function CommandDialog({ open: _open, onOpenChange: _onOpenChange, ...props }) {
    return _jsx(Command, { ...props });
}





