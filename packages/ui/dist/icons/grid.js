"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const GridIcon = forwardRef(function GridIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("rect", { x: "3", y: "3", width: "8", height: "8", rx: "1" }), _jsx("rect", { x: "13", y: "3", width: "8", height: "8", rx: "1" }), _jsx("rect", { x: "3", y: "13", width: "8", height: "8", rx: "1" }), _jsx("rect", { x: "13", y: "13", width: "8", height: "8", rx: "1" })] }));
});
GridIcon.displayName = 'GridIcon';
export { GridIcon };





