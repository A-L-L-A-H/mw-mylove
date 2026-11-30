import type { PixelFxProp } from "../pixelfx-registry.js";
export type ComicTheaterPanelItem = {
    id: string;
    beat: string;
    imageSrc: string;
    imageAlt: string;
    speaker: string;
    dialogue: string;
    dialogueId?: string;
    caption?: string;
};
export type ComicTheaterProps = {
    episodeCode: string;
    title: string;
    panels: readonly ComicTheaterPanelItem[];
    fx?: PixelFxProp;
    className?: string;
};
export declare function ComicTheater({ episodeCode, title, panels, fx, className, }: ComicTheaterProps): import("react").JSX.Element | null;
