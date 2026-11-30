"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const AnimeSparkleIcon = forwardRef(function AnimeSparkleIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("path", { d: "m12 2 2 6.5L20.5 10.5 14 12.5 12 19l-2-6.5-6.5-2L10 8.5 12 2Z" }), _jsx("path", { d: "M18.5 16.5v4M16.5 18.5h4" })] }));
});
AnimeSparkleIcon.displayName = 'AnimeSparkleIcon';
export { AnimeSparkleIcon };





