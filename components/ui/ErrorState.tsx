import EmptyState from "./EmptyState";

type Props = {
  title?: string;
  message?: string;
  onRetry?: () => void;
  fullScreen?: boolean;
};

export default function ErrorState({
  title = "Something went wrong",
  message = "Please check your connection and try again.",
  onRetry,
  fullScreen = false,
}: Props) {
  return (
    <EmptyState
      icon="alert-circle-outline"
      tone="danger"
      title={title}
      message={message}
      actionLabel={onRetry ? "Try again" : undefined}
      onAction={onRetry}
      fullScreen={fullScreen}
    />
  );
}