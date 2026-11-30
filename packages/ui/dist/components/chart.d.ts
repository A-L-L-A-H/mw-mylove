import type { PixelFxProp } from "../pixelfx-registry.js";
export type BarChartDatum = {
    label: string;
    value: number;
};
export type BarChartProps = {
    title: string;
    data: readonly BarChartDatum[];
    locale?: string;
    valueLabel?: string;
    renderValue?: (value: number) => string;
    loading?: boolean;
    error?: string;
    emptyMessage?: string;
    fx?: PixelFxProp;
    className?: string;
};
export declare function BarChart({ title, data, locale, valueLabel, loading, error, emptyMessage, fx, className, }: BarChartProps): import("react").JSX.Element;
export type LineChartSeries = {
    label: string;
    values: readonly number[];
};
export type LineChartProps = {
    title: string;
    labels: readonly string[];
    series: readonly LineChartSeries[];
    locale?: string;
    valueLabel?: string;
    renderValue?: (value: number) => string;
    loading?: boolean;
    error?: string;
    emptyMessage?: string;
    fx?: PixelFxProp;
    className?: string;
};
export declare function LineChart({ title, labels, series, locale, loading, error, emptyMessage, fx, className, }: LineChartProps): import("react").JSX.Element;
