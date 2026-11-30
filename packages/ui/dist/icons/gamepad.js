"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const GamepadIcon = forwardRef(function GamepadIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("path", { d: "M6.5 7h11a4 4 0 0 1 3.9 4.8l-.9 4.5a2.6 2.6 0 0 1-4.5 1.2L14.2 15.5H9.8L8 17.5a2.6 2.6 0 0 1-4.5-1.2l-.9-4.5A4 4 0 0 1 6.5 7Z" }), _jsx("path", { d: "M7.5 10.5v3M6 12h3" }), _jsx("circle", { cx: "15.5", cy: "11", r: "0.8" }), _jsx("circle", { cx: "17.5", cy: "12.8", r: "0.8" })] }));
});
GamepadIcon.displayName = 'GamepadIcon';
export { GamepadIcon };





