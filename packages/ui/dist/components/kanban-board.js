"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Badge } from "./badge.js";
import { Button } from "./button.js";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function KanbanBoard({ columns, onCardAction, fx = "auto", className = "", ...rest }) {
    const pfx = useComponentPixelFx({
        kind: "kanban-board",
        fx,
        placement: "background",
    });
    return (_jsxs("div", { role: "region", className: cn("mw-ui-kanban", className), ...pfx.dataAttributes, ...pfx.handlers, style: {
            position: "relative",
            display: "grid",
            gridTemplateColumns: `repeat(auto-fit, minmax(15rem, 1fr))`,
            gap: "0.85rem",
            alignItems: "start",
            ...rest.style,
        }, ...rest, children: [pfx.layer, columns.map((column) => {
                const cards = column.cards ?? [];
                const displayCount = column.count ?? cards.length;
                return (_jsxs("section", { "aria-label": column.title, className: "mw-ui-kanban-column", style: {
                        display: "grid",
                        gap: "0.65rem",
                        padding: "0.85rem",
                        border: "var(--mw-frame-width, 1.5px) solid var(--mw-border)",
                        background: "var(--mw-surface-muted)",
                    }, children: [_jsxs("header", { style: {
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "0.5rem",
                            }, children: [_jsx("h4", { style: { margin: 0, fontSize: "0.9rem", fontWeight: 700 }, children: column.title }), _jsx(Badge, { size: "sm", children: displayCount })] }), cards.length === 0 ? (_jsx("p", { style: {
                                margin: 0,
                                padding: "0.85rem",
                                border: "1px dashed var(--mw-border)",
                                color: "var(--mw-muted-foreground)",
                                fontSize: "0.82rem",
                            }, children: column.emptyState ?? "No items in this column." })) : (_jsx("ul", { style: {
                                listStyle: "none",
                                margin: 0,
                                padding: 0,
                                display: "grid",
                                gap: "0.55rem",
                            }, children: cards.map((card) => (_jsxs("li", { style: {
                                    display: "grid",
                                    gap: "0.4rem",
                                    padding: "0.75rem",
                                    border: "1px solid var(--mw-border)",
                                    background: "var(--mw-surface)",
                                    boxShadow: "var(--mw-shadow-ink)",
                                }, children: [_jsxs("div", { style: {
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            gap: "0.4rem",
                                        }, children: [_jsx("strong", { style: { fontSize: "0.88rem" }, children: card.title }), card.badge ? (_jsx(Badge, { size: "sm", variant: "primary", children: card.badge })) : null] }), card.detail ? (_jsx("p", { style: {
                                            margin: 0,
                                            fontSize: "0.8rem",
                                            color: "var(--mw-muted-foreground)",
                                        }, children: card.detail })) : null, onCardAction ? (_jsx("div", { children: _jsx(Button, { size: "xs", variant: "outline", onClick: () => onCardAction(card.id, column.id), children: card.actionLabel ?? "Inspect card" }) })) : null] }, card.id))) }))] }, column.id));
            })] }));
}





