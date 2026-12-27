"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { getGoogleAccountEmail, preloadGoogleIdentity, requestGoogleAccountToken } from "@/lib/drive/google-drive-client";
import { useGoogleDriveClientId, useTrainingDataEndpoint } from "@/hooks/use-google-drive-client-id";
import { isSharedTestEnvironment, isTestEnvironment } from "@/lib/cloud/config";

export function GoogleDriveSettings() {
  const savedClientId = useGoogleDriveClientId();
  const savedEndpoint = useTrainingDataEndpoint();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (!isTestEnvironment && !isSharedTestEnvironment) void preloadGoogleIdentity().catch(() => undefined); }, []);

  async function connect() {
    if (!savedClientId) return;
    setBusy(true);
    setStatus("Googleの認証画面を開いています…");
    try {
      const token = await requestGoogleAccountToken(savedClientId);
      const email = await getGoogleAccountEmail(token);
      setStatus(`${email}でログインを確認しました。送信時にもGoogleアカウント認証が必要です。`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Googleログインを確認できませんでした。設定をご確認ください。");
    } finally {
      setBusy(false);
    }
  }

  if (isSharedTestEnvironment) return <section className="panel" aria-labelledby="drive-settings-title"><h2 id="drive-settings-title" className="section-title">学習データの共有</h2><p className="mt-2 text-sm leading-7 text-[var(--muted)]">テスト環境では学習データの共有は無効です。</p></section>;

  return <section className="panel" aria-labelledby="drive-settings-title">
    <h2 id="drive-settings-title" className="section-title">学習データの共有</h2>
    <p className="mt-3 text-sm leading-7 text-[var(--muted)]">共有は任意です。Googleログインと毎回の同意の後、アプリ所有者の非公開Driveへ送信します。個人のDriveへのアクセスは要求しません。</p>
    <dl className="mt-4 grid gap-3 rounded-lg bg-[var(--sand)] p-4 text-sm leading-6 text-[var(--ink-soft)] sm:grid-cols-2"><div><dt className="font-semibold">共有先</dt><dd>{savedEndpoint ? "アプリ共通のDriveに設定済み" : "運営側で準備中"}</dd></div><div><dt className="font-semibold">Googleログイン</dt><dd>{savedClientId ? "設定済み" : "未設定"}</dd></div></dl>
    <div className="mt-4"><Button type="button" variant="secondary" className="w-full sm:w-auto" onClick={() => void connect()} disabled={!savedClientId || busy}>{busy ? "確認中…" : "Googleログインを確認"}</Button></div>
    {status ? <p role="status" className="mt-3 break-words text-sm leading-6 text-[var(--muted)]">{status}</p> : null}
    <details className="mt-4 border-t border-[var(--line)] text-sm leading-7 text-[var(--muted)]"><summary className="min-h-11 py-3 font-medium">管理者向けの接続設定</summary><p className="mt-2">OAuthの承認済みJavaScript生成元には <span className="select-all break-all">https://waveargz.github.io</span> と、ローカル開発用の <span className="select-all break-all">http://localhost:3000</span> を登録してください。写真を再圧縮して位置情報などのEXIFを除いてから、修正済み料理名・候補・栄養値とともに共有Driveへ送ります。受け口URLは運営側で一元管理します。</p></details>
  </section>;
}
