"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const ModelIcon = forwardRef(function ModelIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("rect", { x: "3.5", y: "4", width: "17", height: "16", rx: "1" }), _jsx("path", { d: "M3.5 9h17M9 9v11m6-11v11M3.5 14.5h17" })] }));
});
ModelIcon.displayName = 'ModelIcon';
export { ModelIcon };





