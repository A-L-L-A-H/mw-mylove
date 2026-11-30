"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useMemo } from "react";
import { cn } from "../lib/cn.js";
import { useMotion } from "../motion/index.js";
export const TacticalRadar = forwardRef(function TacticalRadar({ zoneLabel = "SECTOR 07 · ROOFTOP", blips, scanning = true, className, ...props }, ref) {
    const { reducedMotion } = useMotion();
    return (_jsxs("section", { ref: ref, "aria-label": `Tactical radar ${zoneLabel}`, "data-slot": "tactical-radar", "data-scanning": scanning && !reducedMotion ? "true" : "false", className: cn("mw-ui-radar", className), ...props, children: [_jsxs("div", { className: "mw-ui-radar-head", children: [_jsx("span", { className: "mw-ui-radar-zone", children: zoneLabel }), _jsxs("span", { className: "mw-ui-radar-count", children: [blips.length, " SIGNALS"] })] }), _jsxs("div", { className: "mw-ui-radar-dial", children: [_jsxs("svg", { viewBox: "0 0 140 140", className: "mw-ui-radar-svg", "aria-hidden": "true", children: [_jsx("circle", { cx: "70", cy: "70", r: "62", className: "mw-ui-radar-ring" }), _jsx("circle", { cx: "70", cy: "70", r: "41", className: "mw-ui-radar-ring" }), _jsx("circle", { cx: "70", cy: "70", r: "20", className: "mw-ui-radar-ring" }), _jsx("line", { x1: "70", y1: "8", x2: "70", y2: "132", className: "mw-ui-radar-axis" }), _jsx("line", { x1: "8", y1: "70", x2: "132", y2: "70", className: "mw-ui-radar-axis" }), _jsx("path", { d: "M 70 70 L 70 8 A 62 62 0 0 1 114 26 Z", className: "mw-ui-radar-sweep" }), _jsx("polygon", { points: "70,63 75,74 70,71 65,74", className: "mw-ui-radar-player" }), blips.map((blip) => {
                                const cx = 70 + Math.max(-0.85, Math.min(0.85, blip.x)) * 56;
                                const cy = 70 + Math.max(-0.85, Math.min(0.85, blip.y)) * 56;
                                return (_jsx("g", { className: "mw-ui-radar-blip", "data-kind": blip.kind, children: _jsx("circle", { cx: cx, cy: cy, r: blip.kind === "boss" ? 6 : 4 }) }, blip.id));
                            })] }), _jsx("span", { className: "mw-ui-radar-dir mw-ui-radar-dir-n", "aria-hidden": "true", children: "N" }), _jsx("span", { className: "mw-ui-radar-dir mw-ui-radar-dir-e", "aria-hidden": "true", children: "E" }), _jsx("span", { className: "mw-ui-radar-dir mw-ui-radar-dir-s", "aria-hidden": "true", children: "S" }), _jsx("span", { className: "mw-ui-radar-dir mw-ui-radar-dir-w", "aria-hidden": "true", children: "W" })] })] }));
});
TacticalRadar.displayName = "TacticalRadar";
export const SkillTreeGraph = forwardRef(function SkillTreeGraph({ title = "COMBAT SKILL TREE", availablePoints, nodes, onUnlockNode, className, ...props }, ref) {
    const { triggerSfx } = useMotion();
    const nodeMap = useMemo(() => new Map(nodes.map((node) => [node.id, node])), [nodes]);
    const edges = useMemo(() => {
        const list = [];
        for (const node of nodes) {
            for (const reqId of node.requires ?? []) {
                const parent = nodeMap.get(reqId);
                if (parent) {
                    const active = (parent.state === "unlocked" || parent.state === "maxed") &&
                        (node.state === "unlocked" || node.state === "maxed");
                    list.push({ from: parent, to: node, active });
                }
            }
        }
        return list;
    }, [nodes, nodeMap]);
    return (_jsxs("section", { ref: ref, "aria-label": title, "data-slot": "skill-tree-graph", className: cn("mw-ui-skill-tree", className), ...props, children: [_jsxs("div", { className: "mw-ui-skill-tree-head", children: [_jsx("strong", { children: title }), _jsxs("span", { className: "mw-ui-skill-tree-sp", children: [availablePoints, " SP"] })] }), _jsxs("div", { className: "mw-ui-skill-tree-canvas", children: [_jsx("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", className: "mw-ui-skill-tree-edges", "aria-hidden": "true", children: edges.map(({ from, to, active }) => (_jsx("line", { x1: from.x, y1: from.y, x2: to.x, y2: to.y, "data-active": active ? "true" : "false", className: "mw-ui-skill-tree-edge" }, `${from.id}-${to.id}`))) }), nodes.map((node) => {
                        const canUnlock = node.state === "available" && availablePoints >= node.cost;
                        return (_jsxs("button", { type: "button", "data-state": node.state, disabled: !canUnlock, className: "mw-ui-skill-node", style: { left: `${node.x}%`, top: `${node.y}%` }, title: node.summary ?? node.label, onClick: () => {
                                if (!canUnlock)
                                    return;
                                triggerSfx("level-up");
                                onUnlockNode?.(node);
                            }, children: [_jsx("span", { className: "mw-ui-skill-node-label", children: node.label }), _jsx("small", { className: "mw-ui-skill-node-meta", children: node.state === "maxed"
                                        ? "MAX"
                                        : node.state === "unlocked"
                                            ? "ON"
                                            : `${node.cost} SP` })] }, node.id));
                    })] })] }));
});
SkillTreeGraph.displayName = "SkillTreeGraph";




