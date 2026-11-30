import type { PixelFxProp } from "../pixelfx-registry.js";
export type CharacterPreviewProps = {
    clipId: string;
    fallbackAsset: string;
    frames: readonly string[];
    fx?: PixelFxProp;
    className?: string;
};
export declare function CharacterPreview({ clipId, fallbackAsset, frames, fx, className, }: CharacterPreviewProps): import("react").JSX.Element;
