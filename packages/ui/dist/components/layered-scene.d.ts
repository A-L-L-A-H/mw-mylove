import { type CSSProperties } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export type SceneLayerDescriptor = {
    id: string;
    src: string;
    alt?: string;
    zOrder: number;
    pivot?: {
        x: number;
        y: number;
    };
    parallax?: {
        x: number;
        y: number;
    };
    opacity?: number;
    visible?: boolean;
};
export type SceneBreakpointDescriptor = {
    id?: string;
    name?: string;
    minWidth?: number;
    maxWidth?: number;
    aspectRatio?: string;
    layerOverrides?: readonly {
        layerId: string;
        opacity?: number;
        pivot?: {
            x: number;
            y: number;
        };
        parallax?: {
            x: number;
            y: number;
        };
    }[];
};
export type LayeredSceneProps = {
    sceneId: string;
    label: string;
    layers: readonly SceneLayerDescriptor[];
    breakpoints?: readonly SceneBreakpointDescriptor[];
    viewportWidth?: number;
    staticFallback?: string;
    accessibilityFallback?: string;
    forceStatic?: boolean;
    autoPlay?: boolean;
    enableKeyboardCamera?: boolean;
    enablePointerParallax?: boolean;
    fx?: PixelFxProp;
    style?: CSSProperties;
    className?: string;
};
export declare function LayeredScene({ sceneId, label, layers, staticFallback, accessibilityFallback, forceStatic, enableKeyboardCamera, enablePointerParallax, fx, style, className, }: LayeredSceneProps): import("react").JSX.Element;
