"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const SmartphoneIcon = forwardRef(function SmartphoneIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("rect", { x: "6", y: "2.5", width: "12", height: "19", rx: "2" }), _jsx("path", { d: "M10 5h4m-4 13h4" })] }));
});
SmartphoneIcon.displayName = 'SmartphoneIcon';
export { SmartphoneIcon };





