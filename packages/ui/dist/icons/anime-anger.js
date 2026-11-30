"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const AnimeAngerIcon = forwardRef(function AnimeAngerIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("path", { d: "M9 4v4a2 2 0 0 1-2 2H3M15 4v4a2 2 0 0 0 2 2h4M9 20v-4a2 2 0 0 0-2-2H3M15 20v-4a2 2 0 0 1 2-2h4" })] }));
});
AnimeAngerIcon.displayName = 'AnimeAngerIcon';
export { AnimeAngerIcon };





