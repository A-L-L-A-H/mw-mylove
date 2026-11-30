import { type ComponentPropsWithoutRef } from "react";
import { type CharacterMood } from "../lib/character-registry.js";
export type AnimeEmoteKind = "sweatdrop" | "anger" | "shock" | "sparkle" | "question" | "exclaim";
export type AnimeEmoteBubbleProps = ComponentPropsWithoutRef<"span"> & {
    kind: AnimeEmoteKind;
    active?: boolean;
};
export declare const AnimeEmoteBubble: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLSpanElement>, HTMLSpanElement>, "ref"> & {
    kind: AnimeEmoteKind;
    active?: boolean;
} & import("react").RefAttributes<HTMLSpanElement>>;
export type AnimeCutInProps = ComponentPropsWithoutRef<"div"> & {
    active: boolean;
    characterId?: string;
    title?: string;
    subtitle?: string;
    jpCallout?: string;
    tone?: "primary" | "magenta" | "cyan" | "error";
    onDismiss?: () => void;
};
export declare const AnimeCutIn: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    active: boolean;
    characterId?: string;
    title?: string;
    subtitle?: string;
    jpCallout?: string;
    tone?: "primary" | "magenta" | "cyan" | "error";
    onDismiss?: () => void;
} & import("react").RefAttributes<HTMLDivElement>>;
export interface VisualNovelLine {
    readonly id: string;
    readonly speakerId: string;
    readonly position: "left" | "center" | "right";
    readonly mood?: CharacterMood;
    readonly emote?: AnimeEmoteKind;
    readonly text: string;
    readonly choices?: readonly {
        readonly id: string;
        readonly label: string;
    }[];
}
export type VisualNovelStageProps = ComponentPropsWithoutRef<"section"> & {
    sceneTitle?: string;
    castIds: readonly string[];
    lines: readonly VisualNovelLine[];
    onChoiceSelect?: (choiceId: string, lineId: string) => void;
};
export declare const VisualNovelStage: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLElement>, HTMLElement>, "ref"> & {
    sceneTitle?: string;
    castIds: readonly string[];
    lines: readonly VisualNovelLine[];
    onChoiceSelect?: (choiceId: string, lineId: string) => void;
} & import("react").RefAttributes<HTMLElement>>;
export type EpisodeTitleCardProps = ComponentPropsWithoutRef<"div"> & {
    episodeLabel: string;
    title: string;
    jpSubtitle?: string;
    accent?: "primary" | "magenta" | "cyan";
    replayKey?: number;
};
export declare const EpisodeTitleCard: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    episodeLabel: string;
    title: string;
    jpSubtitle?: string;
    accent?: "primary" | "magenta" | "cyan";
    replayKey?: number;
} & import("react").RefAttributes<HTMLDivElement>>;
