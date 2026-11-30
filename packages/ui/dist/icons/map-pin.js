"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const MapPinIcon = forwardRef(function MapPinIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("path", { d: "M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0Z" }), _jsx("circle", { cx: "12", cy: "10", r: "2.5" })] }));
});
MapPinIcon.displayName = 'MapPinIcon';
export { MapPinIcon };





