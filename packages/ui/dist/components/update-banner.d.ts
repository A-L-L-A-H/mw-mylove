export type UpdateBannerStatus = "idle" | "checking" | "available" | "downloading" | "ready" | "error";
export type UpdateBannerProps = {
    currentVersion: string;
    availableVersion?: string;
    status: UpdateBannerStatus;
    releaseUrl?: string;
    errorMessage?: string;
    onCheck?: () => void;
    onInstall?: () => void;
    onDismiss?: () => void;
    fx?: boolean | "auto";
    className?: string;
};
export declare function UpdateBanner({ currentVersion, availableVersion, status, releaseUrl, onCheck, onInstall, onDismiss, fx, className, }: UpdateBannerProps): import("react").JSX.Element;
