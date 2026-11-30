"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const MechaHelmIcon = forwardRef(function MechaHelmIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("path", { d: "M4.5 11.5a7.5 7.5 0 0 1 15 0V17l-4 3.5h-7L4.5 17v-5.5Z" }), _jsx("path", { d: "M5.5 12h13l-1.5 3.5h-10L5.5 12ZM12 4V2m-5.5 3.5L4.5 3M17.5 5.5 19.5 3" })] }));
});
MechaHelmIcon.displayName = 'MechaHelmIcon';
export { MechaHelmIcon };





