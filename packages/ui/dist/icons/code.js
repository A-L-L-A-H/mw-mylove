"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const CodeIcon = forwardRef(function CodeIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("path", { d: "m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18" })] }));
});
CodeIcon.displayName = 'CodeIcon';
export { CodeIcon };





