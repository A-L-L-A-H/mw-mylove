import { type SVGProps } from 'react';
export type SpeechBurstIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const SpeechBurstIcon: import("react").ForwardRefExoticComponent<Omit<SpeechBurstIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { SpeechBurstIcon };
