import type { PixelFxProp } from "../pixelfx-registry.js";
export type TagInputProps = {
    id?: string;
    name?: string;
    label: string;
    value: string[];
    onValueChange: (next: string[]) => void;
    maxTags?: number;
    placeholder?: string;
    disabled?: boolean;
    required?: boolean;
    invalid?: boolean;
    description?: string;
    fx?: PixelFxProp;
    className?: string;
};
export declare function TagInput({ label, value, onValueChange, maxTags, placeholder, description, fx, className, }: TagInputProps): import("react").JSX.Element;
