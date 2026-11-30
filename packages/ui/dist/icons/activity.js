"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const ActivityIcon = forwardRef(function ActivityIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("circle", { cx: "12", cy: "12", r: "8.5" }), _jsx("path", { d: "M12 7v5l3.5 2m-11-9 2-1.5m13 1.5-2-1.5" })] }));
});
ActivityIcon.displayName = 'ActivityIcon';
export { ActivityIcon };





