import { useRef, useState } from "react";
import { useDemoSubmission } from "./useDemoSubmission";

export interface ProfileFormErrors {
	firstName?: string;
	lastName?: string;
	email?: string;
}

export interface SecurityFormErrors {
	password?: string;
	confirmation?: string;
}

export interface NewsletterFormErrors {
	email?: string;
	consent?: string;
}

export interface FormUploadFile {
	id: string;
	name: string;
	size: number;
	status: "success";
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useFormsViewModel() {
	const profile = useDemoSubmission<Record<string, string>>();
	const security = useDemoSubmission<{ twoFactor: boolean }>();
	const newsletter = useDemoSubmission<{ email: string }>();
	const [profileErrors, setProfileErrors] = useState<ProfileFormErrors>({});
	const [securityErrors, setSecurityErrors] = useState<SecurityFormErrors>({});
	const [newsletterErrors, setNewsletterErrors] = useState<NewsletterFormErrors>({});
	const [twoFactor, setTwoFactor] = useState(true);
	const [consent, setConsent] = useState(false);
	const [files, setFiles] = useState<FormUploadFile[]>([]);
	const [detailsOpen, setDetailsOpen] = useState(false);
	const nextFileId = useRef(1);

	function submitProfile(values: {
		firstName: string;
		lastName: string;
		email: string;
		location: string;
	}) {
		const firstName = values.firstName.trim();
		const lastName = values.lastName.trim();
		const email = values.email.trim();
		const location = values.location.trim();
		const errors: ProfileFormErrors = {};
		if (!firstName) errors.firstName = "Enter a first name.";
		if (!lastName) errors.lastName = "Enter a last name.";
		if (!email) errors.email = "Enter an email address.";
		else if (!EMAIL_PATTERN.test(email)) errors.email = "Enter a valid email address.";
		setProfileErrors(errors);
		if (Object.keys(errors).length > 0) return false;
		const payload: Record<string, string> = { firstName, lastName, email };
		if (location) payload.location = location;
		return profile.submit(payload);
	}

	function clearProfileError(field: keyof ProfileFormErrors) {
		setProfileErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
	}

	function updateSecurity(password: string, confirmation: string, twoFactorEnabled = twoFactor) {
		const errors: SecurityFormErrors = {};
		if (password.length < 8) {
			errors.password = "Use at least 8 characters.";
		}
		if (!confirmation) {
			errors.confirmation = "Re-enter your new password.";
		} else if (password !== confirmation) {
			errors.confirmation = "Passwords must match.";
		}
		setSecurityErrors(errors);
		if (Object.keys(errors).length > 0) return false;
		return security.submit({ twoFactor: twoFactorEnabled });
	}

	function clearSecurityError(field: keyof SecurityFormErrors) {
		setSecurityErrors((current) => {
			if (!current[field] && !(field === "password" && current.confirmation)) return current;
			return {
				...current,
				[field]: undefined,
				...(field === "password" ? { confirmation: undefined } : {}),
			};
		});
	}

	function submitNewsletter(rawEmail: string, agreed = consent) {
		const email = rawEmail.trim();
		const errors: NewsletterFormErrors = {};
		if (!email) errors.email = "Enter an email address.";
		else if (!EMAIL_PATTERN.test(email)) errors.email = "Enter a valid email address.";
		if (!agreed) errors.consent = "Confirm that you want to receive updates.";
		setNewsletterErrors(errors);
		if (Object.keys(errors).length > 0) return false;
		return newsletter.submit({ email });
	}

	function clearNewsletterError(field: keyof NewsletterFormErrors) {
		setNewsletterErrors((current) =>
			current[field] ? { ...current, [field]: undefined } : current,
		);
	}

	function addFiles(accepted: readonly { name: string; size: number }[]) {
		setFiles((current) => [
			...current,
			...accepted.map(({ name, size }) => ({
				id: `upload-${nextFileId.current++}`,
				name,
				size,
				status: "success" as const,
			})),
		]);
	}

	function removeFile(id: string) {
		setFiles((current) => current.filter((file) => file.id !== id));
	}

	const submittedPayload: Record<string, unknown> = {};
	if (profile.result) submittedPayload.profile = profile.result;
	if (security.result) submittedPayload.security = security.result;
	if (newsletter.result) submittedPayload.newsletter = newsletter.result;
	const hasSubmissions = Object.keys(submittedPayload).length > 0;

	return {
		profile,
		security,
		newsletter,
		profileErrors,
		submitProfile,
		clearProfileError,
		securityErrors,
		twoFactor,
		setTwoFactor,
		updateSecurity,
		clearSecurityError,
		newsletterErrors,
		consent,
		setConsent,
		submitNewsletter,
		clearNewsletterError,
		files,
		addFiles,
		removeFile,
		detailsOpen,
		setDetailsOpen,
		hasSubmissions,
		submittedPayload,
	};
}
