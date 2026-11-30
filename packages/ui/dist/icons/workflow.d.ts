import { type SVGProps } from 'react';
export type WorkflowIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const WorkflowIcon: import("react").ForwardRefExoticComponent<Omit<WorkflowIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { WorkflowIcon };
