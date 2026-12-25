import { Button } from "@nocoo/basalt/components/button";
import { Checkbox } from "@nocoo/basalt/components/checkbox";
import { Field } from "@nocoo/basalt/components/field";
import { FileDropzone } from "@nocoo/basalt/components/file-dropzone";
import { Input } from "@nocoo/basalt/components/input";
import { InputGroup } from "@nocoo/basalt/components/input-group";
import { Label } from "@nocoo/basalt/components/label";
import { LayerCard } from "@nocoo/basalt/components/layer-card";
import { SectionRule } from "@nocoo/basalt/components/section-rule";
import { SensitiveInput } from "@nocoo/basalt/components/sensitive-input";
import { Separator } from "@nocoo/basalt/components/separator";
import { Switch } from "@nocoo/basalt/components/switch";
import { UploadQueue } from "@nocoo/basalt/components/upload-queue";
import { MapPin } from "lucide-react";
import { DemoFeedback } from "@/components/examples/DemoFeedback";
import { ShowcasePage } from "@/components/ShowcasePage";
import { useFormsViewModel } from "@/viewmodels/useFormsViewModel";

const FORM_STACK_CLASS = "space-y-basalt-layout";

export default function FormsPage() {
	const vm = useFormsViewModel();

	return (
		<ShowcasePage
			title="Forms"
			description="Structured input groups, inline validation, password controls, and file uploads."
		>
			<div className="grid grid-cols-1 gap-basalt-layout @[48rem]/island:grid-cols-2">
				<SectionRule title="Profile Form" className="flex flex-col space-y-0 gap-basalt-layout-sm">
					<LayerCard padding="lg" className="flex-1">
						<form
							noValidate
							aria-label="Profile Form"
							data-form-stack=""
							className={FORM_STACK_CLASS}
							onSubmit={(event) => {
								event.preventDefault();
								const data = new FormData(event.currentTarget);
								vm.submitProfile({
									firstName: String(data.get("firstName") ?? ""),
									lastName: String(data.get("lastName") ?? ""),
									email: String(data.get("email") ?? ""),
									location: String(data.get("location") ?? ""),
								});
							}}
						>
							<div className="grid grid-cols-1 gap-basalt-layout sm:grid-cols-2">
								<Field
									label="First name"
									htmlFor="profile-first"
									required
									error={vm.profileErrors.firstName}
								>
									<Input
										id="profile-first"
										name="firstName"
										required
										placeholder="Alex"
										onChange={() => vm.clearProfileError("firstName")}
									/>
								</Field>
								<Field
									label="Last name"
									htmlFor="profile-last"
									required
									error={vm.profileErrors.lastName}
								>
									<Input
										id="profile-last"
										name="lastName"
										required
										placeholder="Johnson"
										onChange={() => vm.clearProfileError("lastName")}
									/>
								</Field>
							</div>
							<Field label="Email" htmlFor="profile-email" required error={vm.profileErrors.email}>
								<Input
									id="profile-email"
									name="email"
									required
									type="email"
									placeholder="alex@basalt.app"
									onChange={() => vm.clearProfileError("email")}
								/>
							</Field>
							<Field label="Location" htmlFor="profile-location" required={false}>
								<>
									<InputGroup>
										<InputGroup.Addon>
											<MapPin aria-hidden="true" />
										</InputGroup.Addon>
										<InputGroup.Input
											id="profile-location"
											name="location"
											placeholder="San Francisco, CA"
										/>
									</InputGroup>
								</>
							</Field>
							<Button type="submit" loading={vm.profile.status === "pending"}>
								Save profile
							</Button>
							<DemoFeedback {...vm.profile} />
						</form>
					</LayerCard>
				</SectionRule>

				<SectionRule title="Security" className="flex flex-col space-y-0 gap-basalt-layout-sm">
					<LayerCard padding="lg" className="flex-1">
						<form
							noValidate
							aria-label="Security"
							data-form-stack=""
							className={FORM_STACK_CLASS}
							onSubmit={(event) => {
								event.preventDefault();
								const data = new FormData(event.currentTarget);
								vm.updateSecurity(
									String(data.get("password") ?? ""),
									String(data.get("confirmation") ?? ""),
									vm.twoFactor,
								);
							}}
						>
							<Field
								label="Password"
								htmlFor="security-password"
								required
								hint="At least 8 characters."
								error={vm.securityErrors.password}
							>
								<SensitiveInput
									id="security-password"
									name="password"
									required
									minLength={8}
									autoComplete="new-password"
									placeholder="Minimum 8 characters"
									revealLabel="Show password"
									hideLabel="Hide password"
									onChange={() => vm.clearSecurityError("password")}
								/>
							</Field>
							<Field
								label="Confirm password"
								htmlFor="security-confirm"
								required
								error={vm.securityErrors.confirmation}
							>
								<SensitiveInput
									id="security-confirm"
									name="confirmation"
									required
									minLength={8}
									autoComplete="new-password"
									placeholder="Re-enter new password"
									revealLabel="Show confirmation password"
									hideLabel="Hide confirmation password"
									onChange={() => vm.clearSecurityError("confirmation")}
								/>
							</Field>
							<div className="flex items-center justify-between gap-basalt-card rounded-basalt-md border border-basalt-border/60 p-basalt-card-sm">
								<div className="space-y-basalt-space-xs">
									<Label htmlFor="security-2fa" className="cursor-pointer">
										Two-factor authentication
									</Label>
									<p id="security-2fa-hint" className="text-basalt-sm text-basalt-muted-foreground">
										Add a layer of protection
									</p>
								</div>
								<Switch
									id="security-2fa"
									name="twoFactor"
									checked={vm.twoFactor}
									onCheckedChange={vm.setTwoFactor}
									aria-describedby="security-2fa-hint"
								/>
							</div>
							<Button type="submit" loading={vm.security.status === "pending"}>
								Update security
							</Button>
							<DemoFeedback {...vm.security} />
						</form>
					</LayerCard>
				</SectionRule>
			</div>

			<div className="grid grid-cols-1 gap-basalt-layout @[60rem]/island:grid-cols-3">
				<SectionRule title="Newsletter" className="flex flex-col space-y-0 gap-basalt-layout-sm">
					<LayerCard padding="lg" className="flex-1">
						<form
							noValidate
							aria-label="Newsletter"
							data-form-stack=""
							className={FORM_STACK_CLASS}
							onSubmit={(event) => {
								event.preventDefault();
								const data = new FormData(event.currentTarget);
								vm.submitNewsletter(String(data.get("email") ?? ""), vm.consent);
							}}
						>
							<Field label="Email" htmlFor="news-email" required error={vm.newsletterErrors.email}>
								<Input
									id="news-email"
									name="email"
									required
									type="email"
									placeholder="you@company.com"
									onChange={() => vm.clearNewsletterError("email")}
								/>
							</Field>
							<div className="space-y-basalt-space-sm">
								<div className="flex items-center gap-basalt-space-lg">
									<Checkbox
										id="news-consent"
										name="consent"
										required
										checked={vm.consent}
										aria-invalid={vm.newsletterErrors.consent ? true : undefined}
										aria-describedby={
											vm.newsletterErrors.consent ? "news-consent-error" : undefined
										}
										onCheckedChange={(checked) => {
											vm.setConsent(checked === true);
											vm.clearNewsletterError("consent");
										}}
									/>
									<Label
										htmlFor="news-consent"
										className="cursor-pointer font-normal text-basalt-muted-foreground"
									>
										I agree to receive product updates.
									</Label>
								</div>
								{vm.newsletterErrors.consent && (
									<p
										id="news-consent-error"
										role="alert"
										className="text-basalt-sm text-basalt-danger"
									>
										{vm.newsletterErrors.consent}
									</p>
								)}
							</div>
							<Button type="submit" loading={vm.newsletter.status === "pending"}>
								Subscribe
							</Button>
							<DemoFeedback {...vm.newsletter} />
						</form>
					</LayerCard>
				</SectionRule>

				<SectionRule title="File Upload" className="flex flex-col space-y-0 gap-basalt-layout-sm">
					<LayerCard padding="lg" className="flex-1">
						<div className="space-y-basalt-card">
							<FileDropzone
								label="File Upload"
								description="PNG, JPG, or PDF up to 4MB"
								accept="image/png,image/jpeg,application/pdf"
								maxSize={4 * 1024 * 1024}
								browseLabel="Browse files"
								onFilesAccepted={vm.addFiles}
							/>
							<UploadQueue
								label="Uploaded files"
								files={vm.files}
								emptyLabel="No files uploaded yet."
								onRemove={vm.removeFile}
							/>
						</div>
					</LayerCard>
				</SectionRule>

				<SectionRule title="Success State" className="flex flex-col space-y-0 gap-basalt-layout-sm">
					<LayerCard padding="lg" className="flex-1">
						<p className="text-basalt-base font-medium text-basalt-foreground">
							{vm.hasSubmissions ? "Form submitted" : "No submissions yet"}
						</p>
						<p className="text-basalt-sm text-basalt-muted-foreground">
							Local demo. These actions do not update a real account or service.
						</p>
						<Separator className="my-basalt-card-sm bg-basalt-border" />
						<Button
							variant="outline"
							size="sm"
							aria-expanded={vm.detailsOpen}
							onClick={() => vm.setDetailsOpen(!vm.detailsOpen)}
						>
							{vm.detailsOpen ? "Hide details" : "View details"}
						</Button>
						{vm.detailsOpen &&
							(vm.hasSubmissions ? (
								<pre className="mt-basalt-card-sm whitespace-pre-wrap break-words rounded-basalt-md bg-basalt-well p-basalt-card-sm font-basalt-mono text-basalt-sm">
									{JSON.stringify(vm.submittedPayload, null, 2)}
								</pre>
							) : (
								<p className="mt-basalt-card-sm text-basalt-sm text-basalt-muted-foreground">
									Submit any form on this page to inspect its local payload.
								</p>
							))}
					</LayerCard>
				</SectionRule>
			</div>
		</ShowcasePage>
	);
}
