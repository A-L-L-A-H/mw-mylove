"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Button } from "./button.js";
import { Badge } from "./badge.js";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function ComicTheater({ episodeCode, title, panels, fx = "auto", className = "", }) {
    const [activeIndex, setActiveIndex] = useState(0);
    const [lang, setLang] = useState("en");
    const pfx = useComponentPixelFx({
        kind: "comic-theater",
        fx,
        placement: "background",
    });
    const current = panels[activeIndex] ?? panels[0];
    if (!current)
        return null;
    return (_jsxs("section", { className: cn("mw-ui-comic-theater", className), ...pfx.dataAttributes, ...pfx.handlers, style: {
            position: "relative",
            overflow: "hidden",
            display: "grid",
            gap: "0.85rem",
            padding: "1rem",
            border: "2px solid var(--mw-border-strong)",
            background: "var(--mw-surface)",
            boxShadow: "var(--mw-shadow-ink)",
        }, children: [pfx.layer, _jsxs("header", { style: {
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.5rem",
                }, children: [_jsxs("div", { style: { display: "flex", alignItems: "center", gap: "0.55rem" }, children: [_jsx(Badge, { variant: "magenta", size: "sm", children: episodeCode }), _jsx("strong", { style: { fontFamily: "var(--mw-font-display)", fontSize: "1.1rem" }, children: title })] }), _jsxs("div", { style: { display: "flex", gap: "0.35rem" }, children: [_jsx(Button, { size: "xs", variant: lang === "en" ? "default" : "outline", onClick: () => setLang("en"), children: "EN" }), _jsx(Button, { size: "xs", variant: lang === "id" ? "default" : "outline", onClick: () => setLang("id"), children: "ID" })] })] }), _jsxs("div", { style: {
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1.2fr) minmax(14rem, 1fr)",
                    gap: "1rem",
                    alignItems: "center",
                }, children: [_jsxs("figure", { style: { margin: 0, display: "grid", gap: "0.35rem" }, children: [_jsx("img", { src: current.imageSrc, alt: current.imageAlt, style: {
                                    width: "100%",
                                    maxHeight: "15rem",
                                    objectFit: "cover",
                                    border: "2px solid var(--mw-ink)",
                                } }), current.caption ? (_jsx("figcaption", { style: { fontSize: "0.78rem", color: "var(--mw-muted-foreground)" }, children: current.caption })) : null] }), _jsxs("div", { style: { display: "grid", gap: "0.55rem" }, children: [_jsxs(Badge, { size: "sm", variant: "cyan", children: [current.id, " \u00B7 ", current.beat] }), _jsx("strong", { children: current.speaker }), _jsx("blockquote", { style: {
                                    margin: 0,
                                    padding: "0.75rem",
                                    border: "2px solid var(--mw-ink)",
                                    background: "var(--mw-paper)",
                                    color: "var(--mw-ink)",
                                    fontSize: "0.9rem",
                                }, children: lang === "id" && current.dialogueId
                                    ? current.dialogueId
                                    : current.dialogue }), _jsxs("div", { style: { display: "flex", gap: "0.4rem" }, children: [_jsx(Button, { size: "xs", variant: "outline", disabled: activeIndex === 0, onClick: () => setActiveIndex((i) => Math.max(0, i - 1)), children: "Prev panel" }), _jsx(Button, { size: "xs", variant: "outline", disabled: activeIndex >= panels.length - 1, onClick: () => setActiveIndex((i) => Math.min(panels.length - 1, i + 1)), children: "Next panel" })] })] })] })] }));
}





