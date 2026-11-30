"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const AnimeShockIcon = forwardRef(function AnimeShockIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("path", { d: "m6 3 2.5 7.5L5.5 12 9 21M12 2.5v13m0 4v1.5M18 3l-2.5 7.5 3 1.5L15 21" })] }));
});
AnimeShockIcon.displayName = 'AnimeShockIcon';
export { AnimeShockIcon };





