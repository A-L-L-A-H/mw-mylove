"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { getCharacterById } from "../characters.js";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
const sizePx = { sm: 64, md: 96, lg: 140 };
export function CharacterDisplay({ characterId, expression = "idle", size = "md", basePath = "/", fx = "auto", className = "", }) {
    const profile = getCharacterById(characterId);
    const safeBase = basePath.endsWith("/") ? basePath : `${basePath}/`;
    const dim = sizePx[size];
    const spriteSrc = `${safeBase}animation/kuro-signal-idle/kuro-signal-idle-frame-01.png`;
    const pfx = useComponentPixelFx({
        kind: "character-stage",
        fx,
        placement: "background",
    });
    return (_jsxs("figure", { className: cn("mw-ui-character-display", className), "data-character-id": characterId, "data-expression": expression, ...pfx.dataAttributes, ...pfx.handlers, style: {
            position: "relative",
            overflow: "hidden",
            margin: 0,
            display: "inline-grid",
            justifyItems: "center",
            gap: "0.35rem",
            padding: "0.5rem",
            border: "2px solid var(--mw-ink)",
            background: profile?.palette.primary ?? "var(--mw-surface-muted)",
        }, children: [pfx.layer, _jsx("img", { src: spriteSrc, alt: `${profile?.name ?? characterId} (${expression})`, width: dim, height: dim, style: {
                    width: `${dim}px`,
                    height: `${dim}px`,
                    objectFit: "contain",
                    background: "var(--mw-paper)",
                    border: "1.5px solid var(--mw-ink)",
                } }), _jsx("figcaption", { style: {
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    color: "var(--mw-on-magenta)",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                }, children: profile?.name ?? characterId })] }));
}





