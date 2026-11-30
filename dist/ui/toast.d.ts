export declare function Toast({ text, action, onAction, onClose }: {
    text: string;
    action?: string;
    onAction?: () => void;
    onClose: () => void;
}): import("react").ReactPortal;
