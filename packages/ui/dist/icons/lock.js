"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const LockIcon = forwardRef(function LockIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("rect", { x: "4.5", y: "10", width: "15", height: "11", rx: "1.5" }), _jsx("path", { d: "M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" })] }));
});
LockIcon.displayName = 'LockIcon';
export { LockIcon };





