import { type SVGProps } from 'react';
export type GamepadIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const GamepadIcon: import("react").ForwardRefExoticComponent<Omit<GamepadIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { GamepadIcon };
