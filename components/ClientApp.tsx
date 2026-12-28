"use client";

import dynamic from "next/dynamic";

// Konva touches `window` on import, and the board state lives in the browser (IndexedDB),
// so the whole editor renders client-side only.
const App = dynamic(() => import("./App"), {
  ssr: false,
  loading: () => (
    <div className="flex h-dvh items-center justify-center bg-[#e9e3d9]">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-pink-300 border-t-transparent" />
    </div>
  ),
});

export default function ClientApp() {
  return <App />;
}
