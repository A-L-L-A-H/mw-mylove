"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const ElementVoltIcon = forwardRef(function ElementVoltIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("polygon", { points: "13.5 2.5 5.5 13 11.5 13 10.5 21.5 18.5 11 12.5 11" }), _jsx("path", { d: "M4 6.5 6.5 8M18 16l2.5 1.5" })] }));
});
ElementVoltIcon.displayName = 'ElementVoltIcon';
export { ElementVoltIcon };





