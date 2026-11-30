"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const RelationIcon = forwardRef(function RelationIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("circle", { cx: "5", cy: "12", r: "2.5" }), _jsx("circle", { cx: "19", cy: "6", r: "2.5" }), _jsx("circle", { cx: "19", cy: "18", r: "2.5" }), _jsx("path", { d: "m7.4 11 9.2-4m-9.2 6 9.2 4" })] }));
});
RelationIcon.displayName = 'RelationIcon';
export { RelationIcon };





