import type { ReactNode } from "react";
import { cn } from "../utils/cn";
import { BASALT_UI_CLASS } from "../utils/control-surface";
import { Check, FileText, RotateCcw, Trash2, X } from "../utils/internal-icons";
import { Button } from "./button";

export interface UploadFile {
	/** Stable queue identifier. */
	id: string;
	/** Display filename. */
	name: string;
	/** Optional size in bytes. */
	size?: number;
	/** Application-owned transport state. */
	status: "queued" | "uploading" | "success" | "error" | "cancelled";
	/** Progress percentage; omitted means indeterminate. */
	progress?: number;
	/** Application's error message. */
	error?: string;
	/** Optional image/icon. The caller creates and revokes any object URLs. */
	preview?: ReactNode;
}
export interface UploadLabels {
	queued?: string;
	uploading?: string;
	success?: string;
	error?: string;
	cancelled?: string;
	cancel?: string;
	retry?: string;
	remove?: string;
}
const DEFAULT_LABELS = {
	queued: "Queued",
	uploading: "Uploading",
	success: "Uploaded",
	error: "Upload failed",
	cancelled: "Cancelled",
	cancel: "Cancel",
	retry: "Retry",
	remove: "Remove",
};

export interface UploadItemProps {
	/** Current queue entry. The component does not start a network request. */
	file: UploadFile;
	/** Cancel a queued or uploading entry. */
	onCancel?: (id: string) => void;
	/** Retry a failed or cancelled entry. */
	onRetry?: (id: string) => void;
	/** Remove an entry that is not currently uploading. */
	onRemove?: (id: string) => void;
	/** Localized statuses and action labels. */
	labels?: UploadLabels;
	/** Additional root classes. */
	className?: string;
}

export function UploadItem({
	file,
	onCancel,
	onRetry,
	onRemove,
	labels,
	className,
}: UploadItemProps) {
	const text = { ...DEFAULT_LABELS, ...labels };
	const progress =
		typeof file.progress === "number" && Number.isFinite(file.progress)
			? Math.max(0, Math.min(100, file.progress))
			: undefined;
	const active = file.status === "queued" || file.status === "uploading";
	return (
		<div
			data-basalt-surface=""
			data-card-padding="sm"
			className={cn(
				BASALT_UI_CLASS,
				"flex min-w-0 items-start gap-basalt-space-lg rounded-basalt-lg border border-basalt-border p-basalt-card-sm shadow-basalt-card",
				className,
			)}
		>
			<span className="basalt-media-frame flex size-basalt-10 shrink-0 items-center justify-center overflow-hidden rounded-basalt-sm bg-basalt-accent">
				{file.preview ?? (
					<FileText className="size-basalt-5 text-basalt-muted-foreground" aria-hidden="true" />
				)}
			</span>
			<div className="min-w-0 flex-1 space-y-basalt-space-sm">
				<p className="break-words text-basalt-base font-medium">{file.name}</p>
				<p className="text-basalt-sm text-basalt-muted-foreground">
					{file.size !== undefined && `${Math.ceil(file.size / 1024).toLocaleString()} KB · `}
					{text[file.status]}
				</p>
				{file.status === "uploading" && (
					<div
						role="progressbar"
						aria-label={file.name}
						aria-valuemin={0}
						aria-valuemax={100}
						aria-valuenow={progress}
						className="h-basalt-1_5 overflow-hidden rounded-basalt-full bg-basalt-accent"
					>
						<div
							style={{ width: progress === undefined ? "40%" : `${progress}%` }}
							className={cn(
								"h-full rounded-basalt-full bg-basalt-meter-fill-default",
								progress === undefined && "animate-basalt-pulse motion-reduce:animate-none",
							)}
						/>
					</div>
				)}
				{file.status === "error" && file.error && (
					<p role="alert" className="break-words text-basalt-sm text-basalt-danger">
						{file.error}
					</p>
				)}
			</div>
			<div className="flex shrink-0 items-center gap-basalt-space-sm">
				{file.status === "success" && (
					<Check className="size-basalt-icon-lg text-basalt-success" aria-hidden="true" />
				)}
				{active && onCancel && (
					<Button
						size="icon"
						variant="ghost"
						aria-label={`${text.cancel} ${file.name}`}
						onClick={() => onCancel(file.id)}
					>
						<X />
					</Button>
				)}
				{(file.status === "error" || file.status === "cancelled") && onRetry && (
					<Button
						size="icon"
						variant="ghost"
						aria-label={`${text.retry} ${file.name}`}
						onClick={() => onRetry(file.id)}
					>
						<RotateCcw />
					</Button>
				)}
				{file.status !== "uploading" && onRemove && (
					<Button
						size="icon"
						variant="ghost"
						aria-label={`${text.remove} ${file.name}`}
						onClick={() => onRemove(file.id)}
					>
						<Trash2 />
					</Button>
				)}
			</div>
		</div>
	);
}

export interface UploadQueueProps extends Omit<UploadItemProps, "file"> {
	/** Accessible queue name. */
	label: string;
	/** Application-owned queue entries. */
	files: readonly UploadFile[];
	/** Empty queue text. @default "No files selected." */
	emptyLabel?: string;
}

export function UploadQueue({
	label,
	files,
	emptyLabel = "No files selected.",
	className,
	...actions
}: UploadQueueProps) {
	return (
		<div className={cn(BASALT_UI_CLASS, "min-w-0 space-y-basalt-space-lg", className)}>
			{files.length === 0 ? (
				<p role="status" className="text-basalt-base text-basalt-muted-foreground">
					{emptyLabel}
				</p>
			) : (
				<ul aria-label={label} className="m-0 list-none space-y-basalt-space-lg p-0">
					{files.map((file) => (
						<li key={file.id}>
							<UploadItem file={file} {...actions} />
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
