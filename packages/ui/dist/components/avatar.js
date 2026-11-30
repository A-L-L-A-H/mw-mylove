"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
function getInitials(name) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0)
        return "?";
    if (parts.length === 1)
        return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
export function Avatar({ name, src, size = "md", fx = "auto", className, onMouseEnter, onMouseLeave, ...props }) {
    const pfx = useComponentPixelFx({
        kind: "avatar",
        fx,
        placement: "compact",
    });
    return (_jsxs("span", { role: "img", "aria-label": name, className: cn("mw-ui-avatar", className), "data-size": size, ...pfx.dataAttributes, onMouseEnter: (e) => {
            pfx.handlers.onMouseEnter();
            onMouseEnter?.(e);
        }, onMouseLeave: (e) => {
            pfx.handlers.onMouseLeave();
            onMouseLeave?.(e);
        }, ...props, children: [pfx.layer, src ? (_jsx("img", { src: src, alt: name, style: { width: "100%", height: "100%", objectFit: "cover" } })) : (getInitials(name))] }));
}





