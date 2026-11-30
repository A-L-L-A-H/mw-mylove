"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const KeyframeDiamondIcon = forwardRef(function KeyframeDiamondIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("polygon", { points: "12 3 21 12 12 21 3 12" }), _jsx("polygon", { points: "12 8 16 12 12 16 8 12" })] }));
});
KeyframeDiamondIcon.displayName = 'KeyframeDiamondIcon';
export { KeyframeDiamondIcon };





