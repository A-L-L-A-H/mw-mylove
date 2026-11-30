import { type ComponentPropsWithoutRef, type ReactNode } from "react";
import { type CharacterMood } from "../lib/character-registry.js";
import { type LipSyncPhoneme, type ProceduralSfxPreset } from "../motion/index.js";
import { AnimeCharacterSvg } from "./anime-avatar.js";
import { AnimeCutIn, AnimeEmoteBubble, EpisodeTitleCard, VisualNovelStage, type AnimeCutInProps, type AnimeEmoteBubbleProps, type AnimeEmoteKind, type EpisodeTitleCardProps, type VisualNovelLine, type VisualNovelStageProps } from "./anime-stage.js";
export { AnimeCharacterSvg, AnimeCutIn, AnimeEmoteBubble, EpisodeTitleCard, VisualNovelStage, type AnimeCutInProps, type AnimeEmoteBubbleProps, type AnimeEmoteKind, type EpisodeTitleCardProps, type VisualNovelLine, type VisualNovelStageProps, };
export declare function useLipSync(text: string, visibleChars: number, speaking: boolean): LipSyncPhoneme;
export type CartoonRigMood = CharacterMood;
export type CartoonRigPose = "idle" | "attack" | "victory" | "hurt";
export type CartoonRigSize = "sm" | "md" | "lg";
export type CartoonRigProps = ComponentPropsWithoutRef<"div"> & {
    characterId?: string;
    name?: string;
    mood?: CartoonRigMood;
    pose?: CartoonRigPose;
    size?: CartoonRigSize;
    emote?: AnimeEmoteKind;
    phoneme?: LipSyncPhoneme;
    breathing?: boolean;
    blink?: boolean;
    bounceWalk?: boolean;
    squashTrigger?: number;
    children?: ReactNode;
};
export declare const CartoonRig: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    characterId?: string;
    name?: string;
    mood?: CartoonRigMood;
    pose?: CartoonRigPose;
    size?: CartoonRigSize;
    emote?: AnimeEmoteKind;
    phoneme?: LipSyncPhoneme;
    breathing?: boolean;
    blink?: boolean;
    bounceWalk?: boolean;
    squashTrigger?: number;
    children?: ReactNode;
} & import("react").RefAttributes<HTMLDivElement>>;
export type OnomatopoeiaTone = "impact" | "electric" | "speed" | "comic";
export type OnomatopoeiaSFXProps = ComponentPropsWithoutRef<"div"> & {
    text: string;
    tone?: OnomatopoeiaTone;
    tiltDeg?: number;
    burst?: boolean;
};
export declare const OnomatopoeiaSFX: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    text: string;
    tone?: OnomatopoeiaTone;
    tiltDeg?: number;
    burst?: boolean;
} & import("react").RefAttributes<HTMLDivElement>>;
export type SmearFrameProps = ComponentPropsWithoutRef<"div"> & {
    active: boolean;
    direction?: "left" | "right" | "up";
};
export declare const SmearFrame: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    active: boolean;
    direction?: "left" | "right" | "up";
} & import("react").RefAttributes<HTMLDivElement>>;
export type ImpactFlashProps = ComponentPropsWithoutRef<"div"> & {
    active: boolean;
};
export declare const ImpactFlash: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    active: boolean;
} & import("react").RefAttributes<HTMLDivElement>>;
export interface StoryboardBeat {
    readonly id: string;
    readonly label: string;
    readonly durationMs: number;
    readonly characterId?: string;
    readonly speaker: string;
    readonly line: string;
    readonly mood: CartoonRigMood;
    readonly emote?: AnimeEmoteKind;
    readonly sfxWord?: string;
    readonly sfxTone?: OnomatopoeiaTone;
    readonly audioCue?: ProceduralSfxPreset;
    readonly cameraZoom?: number;
    readonly cameraX?: number;
    readonly impactFlash?: boolean;
}
export type TimelineScrubberUIProps = ComponentPropsWithoutRef<"div"> & {
    beats: readonly StoryboardBeat[];
    activeIndex: number;
    playing: boolean;
    speed: number;
    onSelectBeat: (index: number) => void;
    onTogglePlay: () => void;
    onStep: (delta: number) => void;
    onSpeedChange: (speed: number) => void;
};
export declare const TimelineScrubberUI: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    beats: readonly StoryboardBeat[];
    activeIndex: number;
    playing: boolean;
    speed: number;
    onSelectBeat: (index: number) => void;
    onTogglePlay: () => void;
    onStep: (delta: number) => void;
    onSpeedChange: (speed: number) => void;
} & import("react").RefAttributes<HTMLDivElement>>;
export type StoryboardPlayerProps = ComponentPropsWithoutRef<"section"> & {
    title: string;
    beats: readonly StoryboardBeat[];
    autoPlay?: boolean;
    onExportJson?: (json: string) => void;
};
export declare const StoryboardPlayer: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLElement>, HTMLElement>, "ref"> & {
    title: string;
    beats: readonly StoryboardBeat[];
    autoPlay?: boolean;
    onExportJson?: (json: string) => void;
} & import("react").RefAttributes<HTMLElement>>;
