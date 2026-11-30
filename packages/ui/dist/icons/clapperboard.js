"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const ClapperboardIcon = forwardRef(function ClapperboardIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("rect", { x: "3", y: "9", width: "18", height: "11.5", rx: "1.5" }), _jsx("path", { d: "M3 9 20.5 4.5 21.5 8 3.5 12.5M8 7.8l2 3.2M13.5 6.3l2 3.2" })] }));
});
ClapperboardIcon.displayName = 'ClapperboardIcon';
export { ClapperboardIcon };





