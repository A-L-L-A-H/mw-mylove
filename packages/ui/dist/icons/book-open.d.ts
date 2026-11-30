import { type SVGProps } from 'react';
export type BookOpenIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const BookOpenIcon: import("react").ForwardRefExoticComponent<Omit<BookOpenIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { BookOpenIcon };
