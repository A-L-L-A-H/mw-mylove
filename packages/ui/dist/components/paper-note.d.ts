import { type HTMLAttributes } from "react";
export interface PaperNoteProps extends HTMLAttributes<HTMLDivElement> {
    accent?: "yellow" | "magenta" | "cyan" | "paper";
    fx?: boolean | "auto";
}
export declare function PaperNote({ accent, fx, className, style, children, onMouseEnter, onMouseLeave, ...props }: PaperNoteProps): import("react").JSX.Element;
