import type { PixelFxProp } from "../pixelfx-registry.js";
export type EpistemicBranchChoice = "preserve-unknown" | "mark-draft" | "request-source";
export type EpistemicBranchPanelProps = {
    selectedBranch: EpistemicBranchChoice;
    gapCount: number;
    onSelectBranch: (branch: EpistemicBranchChoice) => void;
    fx?: PixelFxProp;
    className?: string;
};
export declare function EpistemicBranchPanel({ selectedBranch, gapCount, onSelectBranch, fx, className, }: EpistemicBranchPanelProps): import("react").JSX.Element;
