export type QuestStatus = "active" | "completed" | "locked";
export type RewardBadgeEntry = {
    id: string;
    label: string;
    icon?: React.ReactNode;
    rarity?: "common" | "rare" | "epic" | "legendary";
};
export type RewardPanelProps = {
    title: string;
    description?: string;
    completedCount?: number;
    totalCount?: number;
    headingLevel?: number;
    entries?: RewardBadgeEntry[];
    badges?: Array<{
        badgeId: string;
        title: string;
        rank: string;
        unlocked: boolean;
    }>;
    fx?: boolean | "auto";
    className?: string;
};
export declare function RewardPanel({ title, entries, fx, className, }: RewardPanelProps): import("react").JSX.Element;
export type QuestCardProps = {
    title: string;
    description?: string;
    completedSteps: number;
    totalSteps: number;
    status?: QuestStatus;
    badgeId?: string;
    rewardLabel?: string;
    basePath?: string;
    fx?: boolean | "auto";
    className?: string;
};
export declare function QuestCard({ title, description, completedSteps, totalSteps, status, rewardLabel, fx, className, }: QuestCardProps): import("react").JSX.Element;
export type AchievementBadgeProps = {
    badgeId: string;
    title: string;
    rank?: string;
    unlocked?: boolean;
    basePath?: string;
    fx?: boolean | "auto";
    className?: string;
};
export declare function AchievementBadge({ title, rank, unlocked, fx, className, }: AchievementBadgeProps): import("react").JSX.Element;
