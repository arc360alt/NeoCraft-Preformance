import { useEffect, useState } from "react";
import type { DownloadsResponse, DownloadVersion } from "../types";
import RendererBar from "../components/RendererBar";
import VersionList from "../components/VersionList";
import DownloadPanel from "../components/DownloadPanel";
import Modal from "../components/Modal";
import Btn from "../components/Btn";
import { downloadRenamed } from "../download";

// First version of each renderer's pack that bundles the NeoCraft client mod
// (not on Modrinth/CurseForge). Keys must match category names in downloads.json.
const EXTERNAL_MOD_MIN_VERSION: Record<string, string> = {
	Sodium: "26.3",
	Nividium: "26.3",
	VulkanMod: "26.1.2",
};

// Compares dotted version labels numerically; returns false for non-numeric
// labels like "1.8.9 OptiFine" so they never match.
function isAtLeast(label: string, min: string): boolean {
	if (!/^\d+(\.\d+)*$/.test(label)) return false;
	const a = label.split(".").map(Number);
	const b = min.split(".").map(Number);
	for (let i = 0; i < Math.max(a.length, b.length); i++) {
		const diff = (a[i] ?? 0) - (b[i] ?? 0);
		if (diff !== 0) return diff > 0;
	}
	return true;
}

function hasExternalMod(renderer: string | null, v: DownloadVersion): boolean {
	const min = renderer ? EXTERNAL_MOD_MIN_VERSION[renderer] : undefined;
	return !!min && isAtLeast(v.label, min);
}

export default function Downloads({ data, error }: { data: DownloadsResponse | null; error: string | null }) {
	const [renderer, setRenderer] = useState<string | null>(null);
	const [version, setVersion] = useState<DownloadVersion | null>(null);
	const [warnVersion, setWarnVersion] = useState<DownloadVersion | null>(null);

	useEffect(() => {
		if (data && !renderer) {
			const firstRenderer = Object.keys(data.categories)[0];
			if (firstRenderer) setRenderer(firstRenderer);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [data]);

	const handleSelectRenderer = (name: string) => {
		setRenderer(name);
		setVersion(null);
	};

	const startDownload = (v: DownloadVersion) => {
		downloadRenamed(v.url);
	};

	// Packs that bundle the NeoCraft client mod (not hosted on Modrinth/
	// CurseForge) always go through the modal, since launchers may flag that
	// mod on import — the modal explains it before the file arrives.
	const handleDownloadClick = () => {
		if (!version || !version.url) return;
		const hasIssues = !version.supported || (version.unsupportedMods?.length ?? 0) > 0;
		if (hasIssues || hasExternalMod(renderer, version)) {
			setWarnVersion(version);
		} else {
			startDownload(version);
		}
	};

	const warnHasIssues = !!warnVersion && (!warnVersion.supported || (warnVersion.unsupportedMods?.length ?? 0) > 0);

	if (error) {
		return (
			<div className="page-content center">
				<img className="-img -error" src="/oreui/res/error.png" alt="" />
				<p>Failed to load downloads: {error}</p>
			</div>
		);
	}

	if (!data) {
		return (
			<div className="page-content center">
				<img className="-icon -loading" src="/oreui/res/loading.gif" alt="" />
				<p>Loading downloads...</p>
			</div>
		);
	}

	const activeCategory = renderer ? data.categories[renderer] : null;

	return (
		<div className="page-content downloads-page">
			<h1 className="title">Downloads</h1>

			<RendererBar categories={data.categories} selected={renderer} onSelect={handleSelectRenderer} />

			{activeCategory && (
				<>
					<p className="renderer-description">{activeCategory.description}</p>
					<VersionList versions={activeCategory.versions} selected={version} onSelect={setVersion} />
				</>
			)}

			{version && (
				<DownloadPanel
					version={version}
					background={data.versionBackgrounds[version.label] ?? null}
					onDownloadClick={handleDownloadClick}
				/>
			)}

			{warnVersion && (
				<Modal
					title={
						!warnVersion.supported
							? "This version is discontinued"
							: warnHasIssues
								? "Incompatible mods"
								: "Before you import"
					}
					confirmLabel={warnHasIssues ? "Download Anyway" : "Download"}
					confirmColor={warnHasIssues ? "red" : "green"}
					bannerSrc="/oreui/res/warn.png"
					onCancel={() => setWarnVersion(null)}
					onConfirm={() => {
						startDownload(warnVersion);
						setWarnVersion(null);
					}}
				>
					{!warnVersion.supported && (
						<p>This version is no longer supported and will not receive updates or fixes.</p>
					)}
					{warnVersion.unsupportedMods && warnVersion.unsupportedMods.length > 0 && (
						<>
							<p>The following mods are known to be incompatible with this version:</p>
							<ul>
								{warnVersion.unsupportedMods.map((mod) => (
									<li key={mod}>{mod}</li>
								))}
							</ul>
						</>
					)}
					{hasExternalMod(renderer, warnVersion) && (
						<>
							<p>
								When you import this modpack into your launcher, it may warn you about a mod that isn't on Modrinth or
								CurseForge. Don't worry — this mod is completely safe. It's developed by the NeoCraft team specifically
								for this modpack, and its source code is publicly available.
							</p>
							<Btn
								className="normal link"
								onClick={() =>
									window.open("https://github.com/arc360alt/NeoCraft-Client", "_blank", "noopener,noreferrer")
								}
							>
								View Source Code
							</Btn>
						</>
					)}
				</Modal>
			)}
		</div>
	);
}
