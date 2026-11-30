"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useState } from "react";
import { Label } from "./label.js";
import { Input } from "./input.js";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function TagInput({ label, value, onValueChange, maxTags, placeholder = "Add tag", description, fx = "auto", className = "", }) {
    const id = useId();
    const [draft, setDraft] = useState("");
    const pfx = useComponentPixelFx({
        kind: "tag-input",
        fx,
        placement: "burst",
    });
    const addTag = (raw) => {
        const clean = raw.trim().replace(/,+$/u, "");
        if (!clean)
            return;
        if (value.includes(clean)) {
            setDraft("");
            return;
        }
        if (typeof maxTags === "number" && value.length >= maxTags)
            return;
        onValueChange([...value, clean]);
        pfx.triggerBurst();
        setDraft("");
    };
    return (_jsxs("div", { className: cn("mw-ui-tag-input", className), ...pfx.dataAttributes, style: { position: "relative", display: "grid", gap: "0.45rem" }, children: [pfx.layer, _jsx(Label, { htmlFor: id, children: label }), _jsx("div", { style: {
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "0.35rem",
                }, children: value.map((tag) => (_jsxs("span", { style: {
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.3rem",
                        padding: "0.2rem 0.5rem",
                        border: "1.5px solid var(--mw-border-strong)",
                        background: "var(--mw-surface-muted)",
                        fontSize: "0.78rem",
                        fontWeight: 600,
                    }, children: [_jsx("span", { children: tag }), _jsx("button", { type: "button", "aria-label": `Remove tag ${tag}`, onClick: (e) => {
                                pfx.triggerBurst(e);
                                onValueChange(value.filter((item) => item !== tag));
                            }, style: {
                                border: "none",
                                background: "transparent",
                                color: "var(--mw-foreground)",
                                cursor: "pointer",
                                padding: 0,
                                fontWeight: 700,
                            }, children: "\u00D7" })] }, tag))) }), _jsx(Input, { id: id, value: draft, placeholder: placeholder, disabled: typeof maxTags === "number" && value.length >= maxTags, onChange: (event) => setDraft(event.currentTarget.value), onKeyDown: (event) => {
                    if (event.key === "Enter" || event.key === ",") {
                        event.preventDefault();
                        addTag(draft);
                    }
                } }), description ? (_jsx("small", { style: { color: "var(--mw-muted-foreground)", fontSize: "0.78rem" }, children: description })) : null] }));
}





