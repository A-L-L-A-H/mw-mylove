export type RiotStickerProps = {
    slug: string;
    size?: "sm" | "md" | "lg";
    tilt?: "left" | "right" | "none";
    label?: string;
    basePath?: string;
    fx?: boolean | "auto";
    className?: string;
};
export declare function RiotSticker({ slug, size, tilt, label, fx, className, }: RiotStickerProps): import("react").JSX.Element;
