import { Accordion as RadixAccordion } from "radix-ui";
import type { ComponentProps } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export declare function Accordion({ className, fx, ...props }: ComponentProps<typeof RadixAccordion.Root> & {
    fx?: PixelFxProp;
}): import("react").JSX.Element;
export declare function AccordionItem({ className, ...props }: ComponentProps<typeof RadixAccordion.Item>): import("react").JSX.Element;
export declare function AccordionTrigger({ className, children, fx, onClick, ...props }: ComponentProps<typeof RadixAccordion.Trigger> & {
    fx?: PixelFxProp;
}): import("react").JSX.Element;
export declare function AccordionContent({ className, ...props }: ComponentProps<typeof RadixAccordion.Content>): import("react").JSX.Element;
