"use client";

import dynamic from "next/dynamic";

// L'écran de saisie lit le brouillon gardé sur l'appareil : il ne s'affiche
// que dans le navigateur.
const Editor = dynamic(() => import("./Editor"), {
  ssr: false,
  loading: () => <p style={{ padding: 32 }}>Chargement…</p>,
});

export default function EditorLoader() {
  return <Editor />;
}
