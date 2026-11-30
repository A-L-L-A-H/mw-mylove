"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const CalendarClockIcon = forwardRef(function CalendarClockIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("rect", { x: "3.5", y: "5", width: "17", height: "16", rx: "1.5" }), _jsx("path", { d: "M7.5 3v4m9-4v4m-13 2h8" }), _jsx("circle", { cx: "16.5", cy: "16", r: "3.5" }), _jsx("path", { d: "M16.5 14.5V16l1.1.7" })] }));
});
CalendarClockIcon.displayName = 'CalendarClockIcon';
export { CalendarClockIcon };





