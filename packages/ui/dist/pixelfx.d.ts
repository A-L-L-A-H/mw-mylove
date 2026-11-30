import { type CSSProperties, type ElementType, type HTMLAttributes, type MouseEvent, type ReactNode } from "react";
import { type PixelFxModule } from "pixelfx";
import { type ComponentFxKind, type EmpirePaletteId, type PixelFxEffectId, type PixelFxProp, type PixelFxTransitionEffectId, type ResolvedComponentFx } from "./pixelfx-registry.js";
export declare function loadPixelFxModule(id: PixelFxEffectId): Promise<PixelFxModule>;
/**
 * Idle-preloads the core above-the-fold and primary interaction PixelFX modules
 * so first clicks fire with 0ms dynamic import delay.
 */
export declare function preloadCorePixelFx(): void;
type TickerSubscriber = (dtSeconds: number, nowMs: number) => void;
declare class SharedPixelFxTicker {
    private subscribers;
    private rafId;
    private lastTime;
    subscribe(fn: TickerSubscriber): () => void;
    get activeCount(): number;
    private start;
    private stop;
}
export declare const pixelFxTicker: SharedPixelFxTicker;
export type PixelFxQualityTier = "high" | "balanced" | "eco";
export interface PixelFxContextValue {
    readonly enabled: boolean;
    readonly reducedMotion: boolean;
    readonly effectiveEnabled: boolean;
    readonly defaultPalette: EmpirePaletteId;
    readonly quality: PixelFxQualityTier;
    readonly setEnabled: (next: boolean) => void;
    readonly toggleEnabled: () => void;
    readonly setDefaultPalette: (next: EmpirePaletteId) => void;
    readonly setQuality: (next: PixelFxQualityTier) => void;
}
export interface PixelFxProviderProps {
    defaultEnabled?: boolean;
    defaultPalette?: EmpirePaletteId;
    defaultQuality?: PixelFxQualityTier;
    children: ReactNode;
}
export declare function PixelFxProvider({ defaultEnabled, defaultPalette, defaultQuality, children, }: PixelFxProviderProps): import("react").JSX.Element;
export declare function usePixelFx(): PixelFxContextValue;
export interface PixelFxCanvasProps {
    effectId: PixelFxEffectId;
    paletteId?: EmpirePaletteId;
    layer?: "front" | "all";
    loop?: boolean;
    active?: boolean;
    reducedMotion?: boolean;
    respectProvider?: boolean;
    speed?: number;
    seed?: number;
    flip?: boolean;
    lightK?: number;
    width?: number;
    height?: number;
    originXRatio?: number;
    originYRatio?: number;
    triggerKey?: number;
    className?: string;
    style?: CSSProperties;
    ariaLabel?: string;
    onComplete?: () => void;
}
export declare function PixelFxCanvas({ effectId, paletteId, layer, loop, active, reducedMotion: reducedMotionOverride, respectProvider, speed, seed, flip, lightK, width, height, originXRatio, originYRatio, triggerKey, className, style, ariaLabel, onComplete, }: PixelFxCanvasProps): import("react").JSX.Element;
export interface PixelFxTransitionCurtainProps {
    active: boolean;
    triggerKey: number;
    variant?: PixelFxTransitionEffectId;
    paletteId?: EmpirePaletteId;
    scoped?: boolean;
    speed?: number;
    onComplete: () => void;
}
export declare function PixelFxTransitionCurtain({ active, triggerKey, variant, paletteId, scoped, speed, onComplete, }: PixelFxTransitionCurtainProps): import("react").JSX.Element | null;
export interface JaggedBorderSvgProps {
    color?: string;
    className?: string;
}
export declare function JaggedBorderSvg({ color, className, }: JaggedBorderSvgProps): import("react").JSX.Element;
export interface JaggedFrameProps extends HTMLAttributes<HTMLDivElement> {
    borderColor?: string;
    fxEffectId?: PixelFxEffectId;
    fxPaletteId?: EmpirePaletteId;
    fxActive?: boolean;
    fxLoop?: boolean;
    fxSpeed?: number;
    fxSeed?: number;
    fxTriggerKey?: number;
}
export declare function JaggedFrame({ borderColor, fxEffectId, fxPaletteId, fxActive, fxLoop, fxSpeed, fxSeed, fxTriggerKey, className, children, ...rest }: JaggedFrameProps): import("react").JSX.Element;
export interface UsePixelFxBurstResult {
    readonly active: boolean;
    readonly triggerKey: number;
    readonly originXRatio: number | undefined;
    readonly originYRatio: number | undefined;
    readonly trigger: (event?: MouseEvent<HTMLElement> | null) => void;
    readonly handleComplete: () => void;
}
export declare function usePixelFxBurst(): UsePixelFxBurstResult;
export interface PixelFxComponentLayerProps {
    effectId: PixelFxEffectId;
    paletteId?: EmpirePaletteId;
    layer?: "front" | "all";
    loop?: boolean;
    active: boolean;
    speed?: number;
    seed?: number;
    lightK?: number;
    originXRatio?: number;
    originYRatio?: number;
    triggerKey?: number;
    placement?: "background" | "burst" | "inline" | "compact";
    width?: number;
    height?: number;
    onComplete?: () => void;
}
export declare function PixelFxComponentLayer({ effectId, paletteId, layer, loop, active, speed, seed, lightK, originXRatio, originYRatio, triggerKey, placement, width, height, onComplete, }: PixelFxComponentLayerProps): import("react").JSX.Element | null;
export interface UseComponentPixelFxOptions {
    readonly kind: ComponentFxKind;
    readonly variant?: string;
    readonly fx?: PixelFxProp;
    readonly placement?: "background" | "burst" | "inline" | "compact";
    readonly forceActive?: boolean;
}
export interface UseComponentPixelFxResult {
    readonly enabled: boolean;
    readonly resolved: ResolvedComponentFx | null;
    readonly active: boolean;
    readonly triggerBurst: (event?: MouseEvent<HTMLElement> | null) => void;
    readonly dataAttributes: {
        "data-pixelfx": string;
        "data-pixelfx-ready": "true";
    };
    readonly handlers: {
        onMouseEnter: () => void;
        onMouseLeave: () => void;
        onFocus: () => void;
        onBlur: () => void;
    };
    readonly layer: ReactNode;
}
/**
 * Single centralized hook that wires any component into COMPONENT_PIXELFX_MAP
 * with hover + keyboard focus parity, pointer-origin bursts, and zero idle RAF.
 */
export declare function useComponentPixelFx({ kind, variant, fx, placement, forceActive, }: UseComponentPixelFxOptions): UseComponentPixelFxResult;
export interface PixelFxSurfaceProps extends HTMLAttributes<HTMLElement> {
    as?: ElementType;
    kind: ComponentFxKind;
    variant?: string;
    fx?: PixelFxProp;
    placement?: "background" | "burst" | "inline" | "compact";
    forceActive?: boolean;
    jagged?: boolean;
    jaggedColor?: string;
    children?: ReactNode;
}
/**
 * Universal PixelFX-ready surface primitive for cards, banners, panels, and overlays.
 */
export declare function PixelFxSurface({ as: Tag, kind, variant, fx, placement, forceActive, jagged, jaggedColor, className, onMouseEnter, onMouseLeave, onFocus, onBlur, children, ...rest }: PixelFxSurfaceProps): import("react").JSX.Element;
export {};
