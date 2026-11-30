"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const FilterIcon = forwardRef(function FilterIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("path", { d: "M3.5 5h17l-6.5 7v5l-4 2v-7L3.5 5Z" })] }));
});
FilterIcon.displayName = 'FilterIcon';
export { FilterIcon };





