import type { PixelFxProp } from "../pixelfx-registry.js";
export type CharacterBadgeProps = {
    characterId: string;
    size?: "sm" | "md" | "lg";
    showGroup?: boolean;
    fx?: PixelFxProp;
    className?: string;
};
export declare function CharacterBadge({ characterId, size, showGroup, fx, className, }: CharacterBadgeProps): import("react").JSX.Element;
