"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function BarChart({ title, data, locale = "en-US", valueLabel = "Value", loading = false, error, emptyMessage = "No data available.", fx = "auto", className = "", }) {
    const formatter = new Intl.NumberFormat(locale);
    const maxVal = Math.max(1, ...data.map((d) => d.value));
    const pfx = useComponentPixelFx({ kind: "chart", fx, placement: "background" });
    return (_jsxs("figure", { className: cn("mw-ui-chart mw-ui-bar-chart", className), ...pfx.dataAttributes, ...pfx.handlers, style: {
            position: "relative",
            overflow: "hidden",
            margin: 0,
            padding: "0.95rem",
            border: "1.5px solid var(--mw-border)",
            background: "var(--mw-surface)",
            display: "grid",
            gap: "0.65rem",
        }, children: [pfx.layer, _jsx("figcaption", { style: { fontWeight: 700, fontSize: "0.9rem" }, children: title }), loading ? (_jsx("div", { role: "status", "aria-busy": "true", style: { fontSize: "0.82rem", color: "var(--mw-muted-foreground)" }, children: "Loading chart\u2026" })) : error ? (_jsx("div", { role: "alert", style: { fontSize: "0.82rem", color: "var(--mw-destructive)" }, children: error })) : data.length === 0 ? (_jsx("p", { style: { margin: 0, fontSize: "0.82rem", color: "var(--mw-muted-foreground)" }, children: emptyMessage })) : (_jsxs(_Fragment, { children: [_jsx("div", { style: { display: "grid", gap: "0.45rem" }, "aria-hidden": "true", children: data.map((item) => {
                            const pct = Math.max(2, Math.round((item.value / maxVal) * 100));
                            return (_jsxs("div", { style: {
                                    display: "grid",
                                    gridTemplateColumns: "6.5rem 1fr auto",
                                    alignItems: "center",
                                    gap: "0.5rem",
                                    fontSize: "0.78rem",
                                }, children: [_jsx("span", { style: { overflow: "hidden", textOverflow: "ellipsis" }, children: item.label }), _jsx("div", { style: {
                                            height: "0.85rem",
                                            background: "var(--mw-surface-muted)",
                                            border: "1px solid var(--mw-border)",
                                        }, children: _jsx("div", { style: {
                                                width: `${item.value === 0 ? 0 : pct}%`,
                                                height: "100%",
                                                background: "var(--mw-primary)",
                                            } }) }), _jsx("span", { style: { fontFamily: "var(--mw-font-mono)" }, children: formatter.format(item.value) })] }, item.label));
                        }) }), _jsxs("table", { className: "sr-only", "aria-label": `${title} data table`, children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { scope: "col", children: "Category" }), _jsx("th", { scope: "col", children: valueLabel })] }) }), _jsx("tbody", { children: data.map((item) => (_jsxs("tr", { children: [_jsx("td", { children: item.label }), _jsx("td", { children: formatter.format(item.value) })] }, item.label))) })] })] }))] }));
}
const SERIES_COLORS = [
    "var(--mw-primary)",
    "var(--mw-cyan)",
    "var(--mw-yellow)",
    "var(--mw-violet)",
];
export function LineChart({ title, labels, series, locale = "en-US", loading = false, error, emptyMessage = "No series points available.", fx = "auto", className = "", }) {
    const formatter = new Intl.NumberFormat(locale);
    const allValues = series.flatMap((s) => s.values);
    const maxVal = Math.max(1, ...allValues);
    const pfx = useComponentPixelFx({ kind: "chart", fx, placement: "background" });
    return (_jsxs("figure", { className: cn("mw-ui-chart mw-ui-line-chart", className), ...pfx.dataAttributes, ...pfx.handlers, style: {
            position: "relative",
            overflow: "hidden",
            margin: 0,
            padding: "0.95rem",
            border: "1.5px solid var(--mw-border)",
            background: "var(--mw-surface)",
            display: "grid",
            gap: "0.65rem",
        }, children: [pfx.layer, _jsx("figcaption", { style: { fontWeight: 700, fontSize: "0.9rem" }, children: title }), loading ? (_jsx("div", { role: "status", "aria-busy": "true", style: { fontSize: "0.82rem", color: "var(--mw-muted-foreground)" }, children: "Loading line chart\u2026" })) : error ? (_jsx("div", { role: "alert", style: { fontSize: "0.82rem", color: "var(--mw-destructive)" }, children: error })) : labels.length === 0 || series.length === 0 ? (_jsx("p", { style: { margin: 0, fontSize: "0.82rem", color: "var(--mw-muted-foreground)" }, children: emptyMessage })) : (_jsxs(_Fragment, { children: [_jsxs("svg", { viewBox: "0 0 260 110", role: "img", "aria-label": title, style: { width: "100%", height: "7rem", overflow: "visible" }, children: [_jsx("line", { x1: "12", y1: "96", x2: "248", y2: "96", stroke: "var(--mw-border)", strokeWidth: "1" }), series.map((s, sIndex) => {
                                const step = labels.length > 1 ? 236 / (labels.length - 1) : 0;
                                const points = s.values
                                    .map((v, i) => {
                                    const x = 12 + i * step;
                                    const y = 96 - (v / maxVal) * 80;
                                    return `${x.toFixed(1)},${y.toFixed(1)}`;
                                })
                                    .join(" ");
                                const color = SERIES_COLORS[sIndex % SERIES_COLORS.length];
                                return (_jsx("polyline", { fill: "none", stroke: color, strokeWidth: "2.5", points: points }, s.label));
                            })] }), _jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: "0.75rem", fontSize: "0.75rem" }, children: series.map((s, i) => (_jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: "0.3rem" }, children: [_jsx("span", { "aria-hidden": "true", style: {
                                        width: "0.65rem",
                                        height: "0.65rem",
                                        background: SERIES_COLORS[i % SERIES_COLORS.length],
                                        display: "inline-block",
                                    } }), s.label] }, s.label))) }), _jsxs("table", { className: "sr-only", "aria-label": `${title} data table`, children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { scope: "col", children: "Point" }), series.map((s) => (_jsx("th", { scope: "col", children: s.label }, s.label)))] }) }), _jsx("tbody", { children: labels.map((label, idx) => (_jsxs("tr", { children: [_jsx("td", { children: label }), series.map((s) => (_jsx("td", { children: formatter.format(s.values[idx] ?? 0) }, s.label)))] }, label))) })] })] }))] }));
}





