import type { PixelFxProp } from "../pixelfx-registry.js";
export type CharacterDisplayProps = {
    characterId: string;
    expression?: string;
    size?: "sm" | "md" | "lg";
    basePath?: string;
    fx?: PixelFxProp;
    className?: string;
    animated?: boolean;
    clipId?: string;
};
export declare function CharacterDisplay({ characterId, expression, size, basePath, fx, className, }: CharacterDisplayProps): import("react").JSX.Element;
