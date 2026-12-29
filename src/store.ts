import { fields, courses as original, articles, names } from "./data";
export type Course = (typeof original)[number];
export type Post = (typeof articles)[number] & {
  id: string;
  published: boolean;
  category: string;
};
export type Certificate = {
  code: string;
  entry: string;
  name: string;
  title: string;
  period: string;
  issued: string;
  revoked: boolean;
};
export const zones = [
  "overview",
  "requests",
  "courses",
  "posts",
  "reports",
  "certificates",
  "activity",
  "staff",
] as const;
export type Zone = (typeof zones)[number];
export const roles: Record<string, { label: string; access: readonly Zone[] }> =
  {
    owner: { label: "مدير النظام", access: zones },
    reviewer: { label: "مراجع الطلبات", access: ["requests", "certificates"] },
    editor: { label: "محرر المحتوى", access: ["courses", "posts"] },
    analyst: { label: "مسؤول التقارير", access: ["reports"] },
  };
type Staff = { name: string; role: string; enabled: boolean };
type Office = {
  courses: Course[];
  posts: Post[];
  certs: Certificate[];
  staff: Staff[];
  actor: number;
  events: { what: string; by: string; when: string }[];
};
const officeKey = "nia-office-1";
export const office: Office = JSON.parse(
  sessionStorage.getItem(officeKey) ?? "null",
) ?? {
  courses: original,
  posts: articles.map((a, i) => ({
    ...a,
    id: String(i + 1),
    published: true,
    category: i === 1 ? "إعلان" : "خبر",
  })),
  certs: [],
  staff: Object.keys(roles).map((role, i) => ({
    name: names[i],
    role,
    enabled: true,
  })),
  actor: 0,
  events: [],
};
export const courses = office.courses;
export const actor = () => office.staff[office.actor];
export const allowed = (zone: Zone) =>
  actor().enabled && roles[actor().role].access.includes(zone);
export function log(what: string, by = actor().name) {
  office.events.unshift({ what, by, when: new Date().toLocaleString("ar-LY") });
  sessionStorage.setItem(officeKey, JSON.stringify(office));
}
export function switchStaff(i: number) {
  if (!office.staff[i]?.enabled) return;
  office.actor = i;
  log("دخول تجريبي • " + roles[actor().role].label);
}
export function setStaff(index: number, member: Staff) {
  if (
    !allowed("staff") ||
    index <= 0 ||
    member.role === "owner" ||
    !roles[member.role]
  )
    return;
  office.staff[index] = member;
  log("تحديث صلاحيات • " + member.name);
}
export function savePost(post: Post) {
  if (!allowed("posts")) return;
  office.posts = [post, ...office.posts.filter((p) => p.id !== post.id)];
  log((post.published ? "نشر • " : "مسودة • ") + post.title);
}
export function saveCourse(c: Course) {
  if (!allowed("courses") || c.session.cap < reserved(c.id)) return;
  const i = courses.findIndex((x) => x.id === c.id);
  if (i < 0) courses.push(c);
  else courses[i] = c;
  log((i < 0 ? "إنشاء برنامج • " : "تعديل برنامج • ") + c.title);
}
export function issue(r: Entry, name: string) {
  const c = courseBy(r.course);
  if (
    !allowed("certificates") ||
    !c ||
    status(r) !== 1 ||
    !(r.kind === "org" ? r.people : [r.profile.name]).includes(name) ||
    office.certs.some((x) => x.entry === r.id && x.name === name && !x.revoked)
  )
    return;
  const code = "DEMO-" + crypto.randomUUID().slice(0, 8).toUpperCase();
  office.certs.unshift({
    code,
    name,
    title: c.title,
    period: c.session.date,
    entry: r.id,
    issued: new Date().toLocaleDateString("ar-LY"),
    revoked: false,
  });
  log("محاكاة إتمام وإصدار شهادة • " + code);
}
export function revoke(cert: Certificate) {
  if (!allowed("certificates") || cert.revoked) return;
  cert.revoked = true;
  log("إلغاء شهادة • " + cert.code);
}
export type Kind = keyof typeof fields;
export type Profile = Record<string, string>;
export const sample = (kind: Kind): Profile =>
  Object.fromEntries(
    Object.entries(fields[kind]).map(([k, v]) => [k, v[1][0]]),
  );
export const states = ["قيد المراجعة", "مقبول", "مطلوب تعديل", "مرفوض"];
export type Entry = {
  id: string;
  kind: Kind;
  profile: Profile;
  course: string;
  people: string[];
  history: { status: number; time: string; note: string }[];
};
export const status = (r: Entry) => r.history[0].status;
export const courseBy = (id: string) => courses.find((c) => c.id === id);
const key = "nia-demo-v1";
const seeds: Entry[] = [0, 1, 3].map((s, i) => {
  const kind = i === 0 ? "org" : "person";
  return {
    id: "NIA-100" + i,
    kind,
    course: ["3", "", ""][i],
    profile: { ...sample(kind), name: i === 2 ? names[1] : sample(kind).name },
    people: i ? [] : names.slice(2, 4),
    history: [{ status: s, time: "28 ديسمبر 2026", note: "طلب تجريبي مسبق" }],
  };
});
export const read = (): Entry[] =>
  JSON.parse(sessionStorage.getItem(key) ?? "null") ?? seeds;
export const reserved = (id: string, except = "") =>
  !id
    ? 0
    : read()
        .filter((r) => r.id !== except && r.course === id && status(r) !== 3)
        .reduce((a, r) => a + (r.people.length || 1), 0);
export const remaining = (id: string, except = "") =>
  (courseBy(id)?.session?.cap ?? 0) - reserved(id, except);
export function save(r: Entry, s = 0, note = "") {
  if (s !== 0 && !allowed("requests"))
    throw new Error("ليست لديك صلاحية المراجعة");
  const item = {
    ...r,
    id: r.id || "NIA-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
    history: [
      { status: s, note, time: new Date().toLocaleString("ar-LY") },
      ...r.history,
    ],
  };
  sessionStorage.setItem(
    key,
    JSON.stringify([item, ...read().filter((x) => x.id !== item.id)]),
  );
  log(
    (s ? states[s] : note) + " • " + item.id,
    s ? actor().name : item.profile.name,
  );
  return item.id;
}
export function reset() {
  if (confirm("مسح الطلبات المحلية وإعادة بيانات العرض الأولية؟")) {
    sessionStorage.removeItem("nia-hidden");
    sessionStorage.removeItem(officeKey);
    sessionStorage.removeItem(key);
    location.hash = "/";
    location.reload();
  }
}

export const hiddenIds = (): string[] =>
  JSON.parse(sessionStorage.getItem("nia-hidden") ?? "[]");
export const visibleCourses = () =>
  courses.filter((c) => !hiddenIds().includes(c.id));
export function toggleCourse(id: string) {
  if (!allowed("courses")) return;
  const hidden = hiddenIds();
  sessionStorage.setItem(
    "nia-hidden",
    JSON.stringify(
      hidden.includes(id) ? hidden.filter((x) => x !== id) : [...hidden, id],
    ),
  );
  log((hidden.includes(id) ? "نشر • " : "إخفاء • ") + courseBy(id)?.title);
}
