"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { Toaster, toast } from "sonner";
import { useComponentPixelFx } from "../pixelfx.js";
export { toast };
export function ToastHost({ fx = "auto", theme: _theme } = {}) {
    const pfx = useComponentPixelFx({ kind: "toast", fx });
    return (_jsx("div", { ...pfx.dataAttributes, style: { display: "contents" }, children: _jsx(Toaster, { position: "bottom-right", richColors: true, closeButton: true }) }));
}





