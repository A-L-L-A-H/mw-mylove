import { type SVGProps } from 'react';
export type SkillNodeIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const SkillNodeIcon: import("react").ForwardRefExoticComponent<Omit<SkillNodeIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { SkillNodeIcon };
