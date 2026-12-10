import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    outDir: "dist",
    // 기출·용어 데이터가 커서 번들이 chunk 경고 기준을 넘는다.
    // 코드 스플리팅 대상이 아니라 한 번에 읽는 정적 데이터라 경고를 올린다.
    chunkSizeWarningLimit: 1500,
  },
});
