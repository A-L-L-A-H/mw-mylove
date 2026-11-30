import type { PixelFxProp } from "../pixelfx-registry.js";
export type DatePickerValue = {
    date: string;
    time?: string;
};
export type DatePickerProps = {
    id?: string;
    name?: string;
    label: string;
    value: DatePickerValue | null;
    onValueChange: (next: DatePickerValue | null) => void;
    includeTime?: boolean;
    disabled?: boolean;
    required?: boolean;
    invalid?: boolean;
    description?: string;
    fx?: PixelFxProp;
    className?: string;
};
export declare function DatePicker({ label, value, onValueChange, includeTime, description, fx, className, }: DatePickerProps): import("react").JSX.Element;
