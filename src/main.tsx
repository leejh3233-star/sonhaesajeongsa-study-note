// 독립 앱 진입점 — Muse 스페이스 SDK 없이, 평범한 Vite + React 앱이다.
// 루트 div에는 data-generated-space-root 속성을 그대로 둬서, 화면 코드의
// 스크롤 저장·복원(persist.ts, App.tsx)이 그대로 동작하게 했다.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./theme.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("missing #root element");
}

createRoot(rootEl).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <div data-generated-space-root>
        <App />
      </div>
    </QueryClientProvider>
  </StrictMode>,
);
