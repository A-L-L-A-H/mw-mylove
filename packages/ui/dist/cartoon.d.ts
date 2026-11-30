import { type ReactNode } from "react";
export type CartoonRigMood = "neutral" | "happy" | "surprised" | "determined" | "angry" | "ko";
export type CartoonRigPose = "idle" | "attack" | "victory" | "hurt" | "guard";
export type AnimeEmoteKind = "sparkle" | "sweatdrop" | "anger" | "shock" | "exclaim" | "question";
export type OnomatopoeiaTone = "impact" | "electric" | "speed" | "comic";
export type CartoonRigProps = {
    characterId: string;
    name?: string;
    mood?: CartoonRigMood;
    pose?: CartoonRigPose;
    emote?: AnimeEmoteKind;
    size?: "sm" | "md" | "lg";
    squashTrigger?: number;
    breathing?: boolean;
    fx?: boolean | "auto";
    className?: string;
};
export declare function CartoonRig({ characterId, name, mood, pose, emote, size, squashTrigger, breathing, fx, className, }: CartoonRigProps): import("react").JSX.Element;
export declare function AnimeEmoteBubble({ kind, }: {
    kind: AnimeEmoteKind;
}): import("react").JSX.Element;
export declare function OnomatopoeiaSFX({ text, tone, tiltDeg, fx, className, }: {
    text: string;
    tone?: OnomatopoeiaTone;
    tiltDeg?: number;
    fx?: boolean | "auto";
    className?: string;
}): import("react").JSX.Element;
export declare function SmearFrame({ active, direction, children, }: {
    active?: boolean;
    direction?: "left" | "right";
    children: ReactNode;
}): import("react").JSX.Element;
export declare function ImpactFlash({ active }: {
    active?: boolean;
}): import("react").JSX.Element | null;
export declare function AnimeCutIn({ active, characterId, onDismiss, fx, }: {
    active: boolean;
    characterId: string;
    onDismiss?: () => void;
    fx?: boolean | "auto";
}): import("react").JSX.Element | null;
export declare function StoryboardPlayer({ frames, }: {
    frames?: ReadonlyArray<{
        id: string;
        title: string;
        note: string;
    }>;
}): import("react").JSX.Element;
export declare function VisualNovelStage({ characterId, dialogue, }: {
    characterId?: string;
    dialogue?: string;
}): import("react").JSX.Element;
export declare function EpisodeTitleCard({ episode, title, fx, }: {
    episode?: string;
    title?: string;
    fx?: boolean | "auto";
}): import("react").JSX.Element;
export declare function useLipSync(active: boolean): boolean;
