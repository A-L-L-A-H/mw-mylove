"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { useState } from "react";
import { Button } from "./button.js";
import { copyToClipboard } from "../utils.js";
export function CopyButton({ value, label = "Copy", copiedLabel = "Copied", size = "sm", variant = "outline", fx = "success-bloom", className, }) {
    const [copied, setCopied] = useState(false);
    async function handleCopy() {
        await copyToClipboard(value);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
    }
    return (_jsx(Button, { size: size, variant: variant, fx: fx === "auto" ? "success-bloom" : fx, className: className, "data-copied": copied ? "true" : "false", onClick: handleCopy, children: copied ? copiedLabel : label }));
}





