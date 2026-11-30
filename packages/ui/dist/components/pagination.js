"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from "./button.js";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function Pagination({ page, pageCount, onPageChange, fx = "auto", className = "", }) {
    const safeCount = Math.max(1, pageCount);
    const safePage = Math.min(Math.max(1, page), safeCount);
    const pages = Array.from({ length: safeCount }, (_, i) => i + 1);
    const pfx = useComponentPixelFx({ kind: "pagination", fx });
    return (_jsxs("nav", { "aria-label": "Pagination", className: cn("mw-ui-pagination", className), ...pfx.dataAttributes, style: {
            display: "flex",
            alignItems: "center",
            gap: "0.35rem",
            flexWrap: "wrap",
        }, children: [_jsx(Button, { size: "xs", variant: "outline", className: "mw-ui-pagination-btn", fx: fx, disabled: safePage <= 1, onClick: () => onPageChange(safePage - 1), children: "Previous" }), pages.map((p) => (_jsx(Button, { size: "xs", variant: p === safePage ? "default" : "outline", className: "mw-ui-pagination-btn", fx: fx, "aria-current": p === safePage ? "page" : undefined, onClick: () => onPageChange(p), children: p }, p))), _jsx(Button, { size: "xs", variant: "outline", className: "mw-ui-pagination-btn", fx: fx, disabled: safePage >= safeCount, onClick: () => onPageChange(safePage + 1), children: "Next" })] }));
}





