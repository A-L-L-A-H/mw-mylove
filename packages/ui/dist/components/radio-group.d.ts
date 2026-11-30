import { RadioGroup as RadixRadioGroup } from "radix-ui";
import type { ComponentProps } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export declare function RadioGroup({ className, fx, ...props }: ComponentProps<typeof RadixRadioGroup.Root> & {
    fx?: PixelFxProp;
}): import("react").JSX.Element;
export declare function RadioGroupItem({ className, fx, onClick, ...props }: ComponentProps<typeof RadixRadioGroup.Item> & {
    fx?: PixelFxProp;
}): import("react").JSX.Element;
