"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const TrophyCrownIcon = forwardRef(function TrophyCrownIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("path", { d: "M3.5 18.5h17l1-10.5-5 4-4.5-6.5L7.5 12l-5-4 1 10.5Z" }), _jsx("path", { d: "M5 21h14" }), _jsx("circle", { cx: "12", cy: "4.5", r: "1" })] }));
});
TrophyCrownIcon.displayName = 'TrophyCrownIcon';
export { TrophyCrownIcon };





