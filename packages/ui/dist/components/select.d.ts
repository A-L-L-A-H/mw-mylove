import { Select as RadixSelect } from "radix-ui";
import type { ComponentProps } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export declare const Select: import("react").FC<RadixSelect.SelectProps>;
export declare const SelectValue: import("react").ForwardRefExoticComponent<RadixSelect.SelectValueProps & import("react").RefAttributes<HTMLSpanElement>>;
export declare function SelectTrigger({ className, children, fx, ...props }: ComponentProps<typeof RadixSelect.Trigger> & {
    fx?: PixelFxProp;
}): import("react").JSX.Element;
export declare function SelectContent({ className, children, position, fx, ...props }: ComponentProps<typeof RadixSelect.Content> & {
    fx?: PixelFxProp;
}): import("react").JSX.Element;
export declare function SelectItem({ className, children, ...props }: ComponentProps<typeof RadixSelect.Item>): import("react").JSX.Element;
