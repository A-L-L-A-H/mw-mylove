"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const ElementSolarIcon = forwardRef(function ElementSolarIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("circle", { cx: "12", cy: "12", r: "4.5" }), _jsx("path", { d: "M12 2v3M12 19v3M2 12h3M19 12h3m-15.1-7.1 2.1 2.1m8 8 2.1 2.1m0-12.2-2.1 2.1m-8 8-2.1 2.1" })] }));
});
ElementSolarIcon.displayName = 'ElementSolarIcon';
export { ElementSolarIcon };





