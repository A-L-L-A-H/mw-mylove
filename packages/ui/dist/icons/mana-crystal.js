"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
const ManaCrystalIcon = forwardRef(function ManaCrystalIcon({ size = 24, title, ...props }, ref) {
    const titleId = useId();
    return (_jsxs("svg", { ref: ref, "aria-hidden": title ? undefined : true, "aria-labelledby": title ? titleId : undefined, height: size, role: title ? 'img' : undefined, fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", width: size, ...props, children: [title ? _jsx("title", { id: titleId, children: title }) : null, _jsx("polygon", { points: "12 2.5 18.5 9.5 12 21.5 5.5 9.5" }), _jsx("path", { d: "M5.5 9.5h13M12 2.5l-2.5 7 2.5 12 2.5-12-2.5-7Z" })] }));
});
ManaCrystalIcon.displayName = 'ManaCrystalIcon';
export { ManaCrystalIcon };





