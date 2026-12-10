import {
  useEffect,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";

// 새로고침해도 보던 페이지가 그대로 남도록, 화면 위치(탭·문제·카드·
// 스크롤 등)를 이 기기의 브라우저 저장소에 남겨 둔다. 공부 기록도
// localStorage에 저장되므로 여기에는 "어디까지 봤는지"만 들어간다.

const PREFIX = "sonhae-study:v1:";

export function readStored<T>(
  key: string,
  fallback: T,
  validate?: (value: unknown) => value is T,
): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (validate && !validate(parsed)) return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function writeStored(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // 저장 공간이 막혀 있어도 공부는 계속할 수 있어야 한다.
  }
}

// useState와 똑같이 쓰되, 값이 바뀔 때마다 저장하고 처음 열 때 복원한다.
export function usePersistentState<T>(
  key: string,
  initial: T,
  validate?: (value: unknown) => value is T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() =>
    readStored(key, initial, validate),
  );
  useEffect(() => {
    writeStored(key, value);
  }, [key, value]);
  return [value, setValue];
}

export const isString = (v: unknown): v is string => typeof v === "string";
export const isBoolean = (v: unknown): v is boolean =>
  typeof v === "boolean";
export const isFiniteNumber = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v);
export const isNullableString = (v: unknown): v is string | null =>
  v === null || typeof v === "string";
export const isNullableNumber = (v: unknown): v is number | null =>
  v === null || (typeof v === "number" && Number.isFinite(v));
export const isStringArray = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === "string");
export const isNullableStringArray = (
  v: unknown,
): v is string[] | null => v === null || isStringArray(v);

export function isOneOf<T extends string>(...values: T[]) {
  return (v: unknown): v is T =>
    typeof v === "string" && (values as string[]).includes(v);
}

// 실제 스크롤은 창이 아니라 앱 루트 요소에서 일어난다.
export function scrollPageToTop(): void {
  document
    .querySelector<HTMLElement>("[data-generated-space-root]")
    ?.scrollTo({ top: 0, behavior: "smooth" });
  window.scrollTo({ top: 0, behavior: "smooth" });
}
