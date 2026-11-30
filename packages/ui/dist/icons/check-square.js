"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const CheckSquareIcon = forwardRef(function CheckSquareIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("rect", { x: "3.5", y: "3.5", width: "17", height: "17", rx: "1.5" }), _jsx("path", { d: "m7.5 12.5 3 3 6-7" })] }));
});
CheckSquareIcon.displayName = 'CheckSquareIcon';
export { CheckSquareIcon };





