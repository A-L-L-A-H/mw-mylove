"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const InboxIcon = forwardRef(function InboxIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("path", { d: "M4 4.5h16l2 10v5H2v-5l2-10Z" }), _jsx("path", { d: "M2.5 14h5l1.7 3h5.6l1.7-3h5" })] }));
});
InboxIcon.displayName = 'InboxIcon';
export { InboxIcon };





