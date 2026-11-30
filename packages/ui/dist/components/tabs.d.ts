import { Tabs as RadixTabs } from "radix-ui";
import type { ComponentProps } from "react";
import { type EmpirePaletteId, type PixelFxEffectId } from "../pixelfx-registry.js";
export declare function Tabs({ className, ...props }: ComponentProps<typeof RadixTabs.Root>): import("react").JSX.Element;
export declare function TabsList({ className, ...props }: ComponentProps<typeof RadixTabs.List>): import("react").JSX.Element;
export interface TabsTriggerProps extends ComponentProps<typeof RadixTabs.Trigger> {
    fx?: PixelFxEffectId | "auto" | false;
    fxPalette?: EmpirePaletteId;
}
export declare function TabsTrigger({ fx, fxPalette, className, children, onClick, ...props }: TabsTriggerProps): import("react").JSX.Element;
export declare function TabsContent({ className, ...props }: ComponentProps<typeof RadixTabs.Content>): import("react").JSX.Element;
