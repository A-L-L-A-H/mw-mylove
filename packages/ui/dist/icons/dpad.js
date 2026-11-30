"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const DpadIcon = forwardRef(function DpadIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("path", { d: "M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6v-6Z" }), _jsx("circle", { cx: "12", cy: "12", r: "1.2" })] }));
});
DpadIcon.displayName = 'DpadIcon';
export { DpadIcon };





