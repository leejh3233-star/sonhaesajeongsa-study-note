import {TRACK,prefix,eligible} from './course'
import {
  useEffect,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";

// 새로고침해도 보던 페이지가 그대로 남도록, 화면 위치(탭·문제·카드·
// 스크롤 등)를 이 기기의 브라우저 저장소에 남겨 둔다. 공부 기록도
// localStorage에 저장되므로 여기에는 "어디까지 봤는지"만 들어간다.

const oldPrefix="sonhae-study:v1:"
const storageKey=(k:string)=>(k==="ai-settings"?oldPrefix:prefix)+k
// 기존 기기에서 최초로 여는 과정만 복제한다. 원본 v1은 그대로 보존한다.
export function copyLegacy(){
 try{
  if(localStorage.getItem(prefix+"copied"))return
  const take=(name:string,filter?:(r:any)=>boolean)=>{
   const raw=localStorage.getItem(oldPrefix+name)
   if(raw==null||localStorage.getItem(prefix+name)!=null)return
   const value=JSON.parse(raw)
   if(filter&&!Array.isArray(value))return
   localStorage.setItem(prefix+name, JSON.stringify(filter?value.filter(filter):value))
  }
  if(TRACK==="신체"||TRACK==="공통"){
   take("store:custom-terms",r=>eligible(r.subject||"공통"))
   take("store:seq")
   take("store:passages",r=>eligible((r.subject||"공통").split(" · ")[0])||TRACK==="공통"&&r.subject==="사진")
   if(TRACK==="신체")take("store:second-attempts")
   else take("store:exam-attempts")
   const custom=JSON.parse(localStorage.getItem(prefix+"store:custom-terms")||"[]")
   take("store:progress",r=>{
    if(typeof r.termKey!=="string")return false
    if(r.termKey.startsWith("custom-"))return custom.some((t:any)=>"custom-"+t.id===r.termKey)
    const second=/^(med-|third-|liab-|auto-|s2-|mk-s2-)/.test(r.termKey)
    return TRACK==="신체"?second:!second
   })
  }
  localStorage.setItem(prefix+"copied","true")
 }catch{}
}
copyLegacy()


export function readStored<T>(
  key: string,
  fallback: T,
  validate?: (value: unknown) => value is T,
): T {
  try {
    const raw = window.localStorage.getItem(storageKey(key));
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
    const full=storageKey(key),raw=JSON.stringify(value)
    if(window.localStorage.getItem(full)===raw)return
    window.localStorage.setItem(full,raw)
    if(/^(study:|store:(progress|study-days|custom-terms|exam-attempts)|book:(?:last$|pocket$|again$|(?:pick|step|recall|route|recap|twin|demand|condition):[^:]+$)|first:answers:|papers:.*:(?:answer:|review$)|second:draft|writing:|practical:|review$|game:best)/.test(key))
      window.dispatchEvent(new Event('study-record-change'));
  } catch {
    window.dispatchEvent(new Event("study-storage-full"));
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
