export const MODAL_HEADER_CLASS = "flex flex-col space-y-basalt-space-sm text-left";

export const MODAL_HEADER_DISMISSIBLE_CLASS = "pe-basalt-card-xl";

export const MODAL_FOOTER_CLASS =
	"flex flex-col-reverse gap-basalt-space-lg sm:flex-row sm:justify-end";

export const MODAL_TITLE_CLASS = "min-w-0 text-basalt-xl font-semibold text-balance wrap-anywhere";

export const MODAL_DESCRIPTION_CLASS =
	"text-basalt-base leading-[var(--basalt-line-relaxed)] text-pretty text-basalt-muted-foreground";

export const MODAL_CLOSE_BUTTON_BASE_CLASS =
	"basalt-touch-target absolute inline-flex basalt-action-icon-sm shrink-0 cursor-pointer items-center justify-center rounded-basalt-sm text-basalt-muted-foreground transition-colors basalt-motion hover:bg-basalt-hover hover:text-basalt-foreground basalt-focus disabled:pointer-events-none";

export const MODAL_CLOSE_BUTTON_CLASS = `top-basalt-card-sm end-basalt-card-sm sm:top-basalt-card sm:end-basalt-card ${MODAL_CLOSE_BUTTON_BASE_CLASS}`;
