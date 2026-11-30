"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const JobsIcon = forwardRef(function JobsIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("rect", { x: "4", y: "4", width: "16", height: "16", rx: "1.5" }), _jsx("path", { d: "M9 4V2.5h6V4m-7 5h8m-8 4h8m-8 4h4" })] }));
});
JobsIcon.displayName = 'JobsIcon';
export { JobsIcon };





