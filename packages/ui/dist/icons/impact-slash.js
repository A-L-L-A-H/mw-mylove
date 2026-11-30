"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const ImpactSlashIcon = forwardRef(function ImpactSlashIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("path", { d: "M4 20 20 4M8.5 19.5 19.5 8.5M4.5 15.5 15.5 4.5" }), _jsx("path", { d: "M3 10h4M17 14h4" })] }));
});
ImpactSlashIcon.displayName = 'ImpactSlashIcon';
export { ImpactSlashIcon };





