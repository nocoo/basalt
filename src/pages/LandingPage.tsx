import "../styles/landing.css";
import { Button } from "@nocoo/basalt/components/button";
import { Link } from "@nocoo/basalt/components/link";
import { Check, Copy } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { InteractiveBrandArtwork } from "@/components/landing/InteractiveBrandArtwork";
import { LandingContent } from "@/components/landing/LandingContent";
import { useSiteTitle } from "@/hooks/use-site-title";
import { LANDING_INSTALL } from "@/lib/landing";
import { SITE } from "@/lib/site";

const LANDING_THEME_COLOR = "#08090b";
const COPY_RESET_MS = 2000;

function CopyCodeButton({
	text,
	label,
	copiedLabel,
	announce,
}: {
	text: string;
	label: string;
	copiedLabel: string;
	announce: boolean;
}) {
	const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
	const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		return () => {
			if (resetTimer.current !== null) clearTimeout(resetTimer.current);
		};
	}, []);

	return (
		<>
			<Button
				variant="ghost"
				size="icon"
				aria-label={status === "copied" ? copiedLabel : label}
				onClick={async () => {
					if (resetTimer.current !== null) {
						clearTimeout(resetTimer.current);
						resetTimer.current = null;
					}
					try {
						await navigator.clipboard.writeText(text);
						setStatus("copied");
						resetTimer.current = setTimeout(() => {
							resetTimer.current = null;
							setStatus("idle");
						}, COPY_RESET_MS);
					} catch {
						setStatus("failed");
					}
				}}
			>
				{status === "copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
			</Button>
			{announce ? (
				<span role="status" className={status === "failed" ? "landing-copy-error" : "sr-only"}>
					{status === "copied"
						? "Copied to clipboard."
						: status === "failed"
							? "Select the command to copy it. Clipboard access is unavailable."
							: ""}
				</span>
			) : (
				<span aria-live="polite" className={status === "failed" ? "landing-copy-error" : "sr-only"}>
					{status === "copied"
						? `${copiedLabel}.`
						: status === "failed"
							? "Select the snippet to copy it. Clipboard access is unavailable."
							: ""}
				</span>
			)}
		</>
	);
}

function CopyInstallCommand() {
	return (
		<CopyCodeButton
			text={LANDING_INSTALL}
			label="Copy install command"
			copiedLabel="Install command copied"
			announce
		/>
	);
}

function useLandingThemeColor() {
	useLayoutEffect(() => {
		const metas = Array.from(
			document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'),
		);
		if (metas.length === 0) {
			const meta = document.createElement("meta");
			meta.setAttribute("name", "theme-color");
			meta.setAttribute("content", LANDING_THEME_COLOR);
			meta.dataset.basaltThemeColorLock = "true";
			document.head.appendChild(meta);
			return () => meta.remove();
		}
		const previous = metas.map((meta) => ({
			meta,
			content: meta.getAttribute("content"),
		}));
		for (const meta of metas) {
			meta.dataset.basaltThemeColorLock = "true";
			meta.setAttribute("content", LANDING_THEME_COLOR);
		}
		return () => {
			for (const { meta, content } of previous) {
				delete meta.dataset.basaltThemeColorLock;
				const media = meta.getAttribute("media") ?? "";
				if (media.includes("light")) {
					meta.setAttribute("content", SITE.themeColorLight);
				} else if (media.includes("dark")) {
					meta.setAttribute("content", SITE.themeColorDark);
				} else if (content !== null) {
					meta.setAttribute("content", content);
				}
			}
		};
	}, []);
}

export default function LandingPage() {
	useSiteTitle();
	useLandingThemeColor();
	return (
		<LandingContent
			linkComponent={Link}
			installAction={<CopyInstallCommand />}
			renderStepAction={(step, index) => (
				<CopyCodeButton
					text={step.code}
					label={`Copy step ${index + 1}: ${step.title}`}
					copiedLabel={`Step ${index + 1} copied`}
					announce={false}
				/>
			)}
			brandArtwork={<InteractiveBrandArtwork />}
		/>
	);
}
