"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { getCharacterById } from "../characters.js";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function CharacterBadge({ characterId, size = "md", showGroup = true, fx = "auto", className = "", }) {
    const pfx = useComponentPixelFx({
        kind: "character-badge",
        fx,
        placement: "compact",
    });
    const profile = getCharacterById(characterId);
    if (!profile) {
        return (_jsx("span", { className: cn("mw-ui-character-badge", className), ...pfx.dataAttributes, children: characterId }));
    }
    return (_jsxs("span", { className: cn("mw-ui-character-badge", className), "data-size": size, "data-character-id": profile.id, ...pfx.dataAttributes, ...pfx.handlers, style: {
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.45rem",
            fontSize: size === "sm" ? "0.78rem" : size === "lg" ? "0.96rem" : "0.85rem",
            fontWeight: 700,
        }, children: [pfx.layer, _jsx("span", { "aria-hidden": "true", style: {
                    width: size === "sm" ? "0.85rem" : "1.1rem",
                    height: size === "sm" ? "0.85rem" : "1.1rem",
                    background: profile.palette.primary,
                    border: `2px solid ${profile.palette.accent}`,
                    display: "inline-block",
                    flexShrink: 0,
                } }), _jsx("span", { children: profile.name }), showGroup ? (_jsx("small", { style: {
                    opacity: 0.78,
                    fontWeight: 600,
                    fontFamily: "var(--mw-font-mono)",
                }, children: profile.codename })) : null] }));
}





