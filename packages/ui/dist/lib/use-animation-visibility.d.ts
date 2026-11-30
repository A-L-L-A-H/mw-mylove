import { type Ref } from "react";
/** Pause decorative and pending-state CSS animations while their element is offscreen. */
export declare function useAnimationVisibility<T extends Element>(externalRef?: Ref<T>): {
    ref: (node: T | null) => void;
    isVisible: boolean;
    visibilityClass: string;
};
