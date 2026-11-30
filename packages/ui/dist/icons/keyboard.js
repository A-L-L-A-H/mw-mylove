"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const KeyboardIcon = forwardRef(function KeyboardIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("rect", { x: "2.5", y: "5", width: "19", height: "14", rx: "1.5" }), _jsx("path", { d: "M6 9h.01m3 0h.01m3 0h.01m3 0h.01m3 0h.01M6 12h.01m3 0h.01m3 0h.01m3 0h.01m3 0h.01M7 15h10" })] }));
});
KeyboardIcon.displayName = 'KeyboardIcon';
export { KeyboardIcon };





