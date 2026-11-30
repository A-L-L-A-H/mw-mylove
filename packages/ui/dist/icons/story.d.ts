import { type SVGProps } from 'react';
export type StoryIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const StoryIcon: import("react").ForwardRefExoticComponent<Omit<StoryIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { StoryIcon };
