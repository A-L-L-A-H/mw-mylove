import { type SVGProps } from 'react';
export type KnowledgeIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const KnowledgeIcon: import("react").ForwardRefExoticComponent<Omit<KnowledgeIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { KnowledgeIcon };
