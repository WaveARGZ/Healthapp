import type { Metadata } from "next";
import { getDeploymentBasePath } from "@/lib/deployment-base-path.mjs";
import { Preview } from "./preview";
import "./preview.css";

export const metadata: Metadata = {
  title: "新機能を試す | BodyMake",
  description: "サンプルで体験する、BodyMakeのiOS版プレビュー。",
  robots: { index: false, follow: false },
};

// Outside the authenticated records layout. No data client or notification provider.
export default function PreviewPage() {
  return <Preview basePath={getDeploymentBasePath()} />;
}
