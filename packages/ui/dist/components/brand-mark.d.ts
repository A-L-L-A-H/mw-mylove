import type { PixelFxProp } from "../pixelfx-registry.js";
export type BrandMarkVariant = "symbol" | "lockup" | "wordmark";
export type BrandMarkTone = "dark" | "light";
export type BrandMarkProps = {
    variant?: BrandMarkVariant;
    tone?: BrandMarkTone;
    basePath?: string;
    fx?: PixelFxProp;
    className?: string;
    decorative?: boolean;
    alt?: string;
};
export declare function BrandMark({ variant, tone, basePath, fx, className, }: BrandMarkProps): import("react").JSX.Element;
