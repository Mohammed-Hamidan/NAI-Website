import { useState, useReducer } from "react";
import {
  LayoutDashboard,
  Inbox,
  LibraryBig,
  Newspaper,
  ChartColumn,
  Award,
  History,
  ShieldCheck,
  ChevronLeft,
  FileSpreadsheet,
  FileText,
  UsersRound,
  CheckCircle,
  Clock,
  Building2,
  ChevronDown,
} from "lucide-react";
import {
  actor,
  allowed,
  office,
  courses,
  courseBy,
  hiddenIds,
  read,
  remaining,
  states,
  status,
  switchStaff,
  issue,
  revoke,
  roles,
  setStaff,
  zones,
  type Zone,
} from "./store";
import { names } from "./data";
import { Requests } from "./Flows";
import { Programs, Posts } from "./Editors";
import { download } from "./reports";
import { Notice, StatusBadge } from "./ui";
const pages = {
  overview: ["نظرة عامة", LayoutDashboard],
  requests: ["طلبات التسجيل", Inbox],
  courses: ["إدارة البرامج", LibraryBig],
  posts: ["الأخبار والإعلانات", Newspaper],
  reports: ["التقارير", ChartColumn],
  certificates: ["الشهادات", Award],
  activity: ["سجل النشاط", History],
  staff: ["الموظفون والصلاحيات", ShieldCheck],
} as const;
const url = (z: Zone) => "#/admin/" + z;
function Activity({ limit }: { limit?: number }) {
  const events = [
    ...office.events,
    ...read()
      .filter((r) => /^NIA-100\d$/.test(r.id))
      .map((r) => ({
        by: r.profile.name,
        what: "تسجيل تجريبي • " + r.id,
        when: "28 ديسمبر 2026",
      })),
  ];
  return (
    <section className="panel feed">
      <div className="between">
        <h2>سجل النشاط</h2>
        {limit && (
          <a href={url("activity")}>
            عرض الكل <ChevronLeft />
          </a>
        )}
      </div>
      {events.slice(0, limit).map((e, i) => (
        <div key={i} className="between line">
          <div>
            <strong>{e.what}</strong>
            <br />
            <small>{e.by}</small>
          </div>
          <small>{e.when}</small>
        </div>
      ))}
    </section>
  );
}
function Overview() {
  const rows = read(),
    counts = states.map((_, i) => rows.filter((r) => status(r) === i).length);
  const metrics = [
    ["جميع الطلبات", rows.length, Inbox, ""],
    ["قيد المراجعة", counts[0], Clock, "?status=0"],
    ["طلبات مقبولة", counts[1], CheckCircle, "?status=1"],
    ["المرشحون", rows.reduce((n, r) => n + r.people.length, 0), UsersRound, ""],
  ] as const;
  const live = courses.filter(
    (c) => c.session?.cap && !hiddenIds().includes(c.id),
  );
  let progress = 0;
  const colors = [
    "var(--yellow)",
    "var(--approved)",
    "var(--revision)",
    "var(--red)",
  ];
  const gradient = counts
    .map((n, i) => {
      const start = progress;
      progress += (100 * n) / rows.length;
      return colors[i] + " " + start + "% " + progress + "%";
    })
    .join(",");
  return (
    <>
      <div className="stats">
        {metrics.map(([name, n, Icon, q]) => (
          <a key={name} href={url("requests") + q}>
            <i>
              <Icon />
            </i>
            <strong>{n}</strong>
            <small>{name}</small>
          </a>
        ))}
      </div>
      <div className="charts">
        <section className="panel">
          <h2>حالات الطلبات</h2>
          <div className="donutbox">
            <div
              aria-hidden
              className="donut"
              style={{ background: "conic-gradient(" + gradient + ")" }}
            >
              <b>{rows.length}</b>
            </div>
            <div>
              {states.map((s, i) => (
                <a key={s} href={url("requests") + "?status=" + i}>
                  <span style={{ background: colors[i] }} />
                  {s} <b>{counts[i]}</b>
                </a>
              ))}
            </div>
          </div>
        </section>
        <section className="panel seats">
          <h2>إشغال المقاعد</h2>
          {!live.length && "لا توجد مواعيد منشورة"}
          {live.map((c) => (
            <a key={c.id} href={"#/programs/" + c.id}>
              <span>{c.title}</span>
              <bdi>
                {c.session.cap - remaining(c.id)} / {c.session.cap}
              </bdi>
              <progress
                aria-label={c.title}
                value={c.session.cap - remaining(c.id)}
                max={c.session.cap}
              />
            </a>
          ))}
        </section>
      </div>
    </>
  );
}
function Reports() {
  const [course, select] = useState(""),
    [state, filter] = useState(""),
    [kind, change] = useState(""),
    [msg, set] = useState("");
  const rows = read().filter(
    (r) =>
      (!course || course === r.course) &&
      (!state || +state === status(r)) &&
      (!kind || r.kind === kind),
  );
  const table = [
    [
      "رقم الطلب",
      "نوع الملف",
      "الاسم",
      "البرنامج",
      "العدد",
      "الحالة",
      "آخر تحديث",
      "المرشحون",
    ],
    ...rows.map((r) => [
      r.id,
      r.kind === "org" ? "جهة" : "فرد",
      r.profile.name,
      courseBy(r.course)?.title || "ملف فقط",
      String(r.course ? r.people.length || 1 : 0),
      states[status(r)],
      r.history[0].time.split("،")[0],
      r.people.join("، "),
    ]),
  ];
  async function run(format: "pdf" | "xlsx") {
    set("جارٍ تجهيز التقرير…");
    try {
      await download(table, format);
      set("تم تجهيز التقرير للتنزيل.");
    } catch {
      set("تعذر تجهيز التقرير. حاول مجددًا.");
    }
  }
  return (
    <section className="panel">
      <h2>تقرير طلبات التسجيل</h2>
      <div className="report-options">
        <select
          aria-label="البرنامج"
          value={course}
          onChange={(e) => select(e.target.value)}
        >
          <option value="">كل البرامج</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
        <select
          aria-label="حالة الطلب"
          value={state}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">جميع الحالات</option>
          {states.map((s, i) => (
            <option key={s} value={i}>
              {s}
            </option>
          ))}
        </select>
        <select
          aria-label="نوع الملف"
          value={kind}
          onChange={(e) => change(e.target.value)}
        >
          <option value="">جميع الملفات</option>
          <option value="person">الأفراد</option>
          <option value="org">الجهات</option>
        </select>
      </div>
      <div className="between toolbar">
        <strong>النتائج • {rows.length}</strong>
        <div className="row wraprow">
          <button disabled={!rows.length} onClick={() => run("xlsx")}>
            <FileSpreadsheet />
            Excel
          </button>
          <button
            disabled={!rows.length}
            className="soft"
            onClick={() => run("pdf")}
          >
            <FileText />
            PDF
          </button>
        </div>
      </div>
      <p role="status">{msg}</p>
      {rows.map((r) => (
        <div className="line between" key={r.id}>
          <bdi>{r.id}</bdi>
          <strong>{r.profile.name}</strong>
          <span>{courseBy(r.course)?.title || "ملف فقط"}</span>
          <StatusBadge value={status(r)} />
        </div>
      ))}
    </section>
  );
}
function Certificates({ refresh }: { refresh: () => void }) {
  const approved = read().filter((r) => status(r) === 1 && r.course);
  return (
    <>
      <section className="panel">
        <h2>محاكاة إتمام التدريب</h2>
        <p>
          للتجربة فقط. إصدار الشهادة يتطلب تأكيد الإتمام لكل مشارك بعد قبول
          طلبه.
        </p>
        {!approved.length && (
          <a href={url("requests")}>
            اقبل طلبًا مرتبطًا ببرنامج للبدء <ChevronLeft />
          </a>
        )}
        {approved.map((r) => (
          <article className="line" key={r.id}>
            <strong>
              {courseBy(r.course)?.title} • <bdi>{r.id}</bdi>
            </strong>
            {(r.kind === "org" ? r.people : [r.profile.name]).map((name) => {
              const cert = office.certs.find(
                (x) => x.name === name && x.entry === r.id && !x.revoked,
              );
              return (
                <div className="between toolbar" key={name}>
                  {name}
                  {cert ? (
                    <a href={"#/verify/" + cert.code}>
                      عرض الشهادة <ChevronLeft />
                    </a>
                  ) : (
                    <button
                      onClick={() => {
                        if (
                          confirm(
                            "تأكيد إتمام التدريب تجريبيًا وإصدار شهادة باسم " +
                              name +
                              "؟",
                          )
                        ) {
                          issue(r, name);
                          refresh();
                        }
                      }}
                    >
                      تأكيد الإتمام والإصدار
                    </button>
                  )}
                </div>
              );
            })}
          </article>
        ))}
      </section>
      <section className="panel">
        <h2>سجل الشهادات</h2>
        {!office.certs.length && "لم تصدر شهادات بعد."}
        {office.certs.map((x) => (
          <div className="line between" key={x.code}>
            <a href={"#/verify/" + x.code}>{x.code}</a>
            <strong>{x.name}</strong>
            {x.revoked ? (
              <span className="tag cancelled">ملغاة</span>
            ) : (
              <button
                className="danger"
                onClick={() => {
                  if (confirm("إلغاء هذه الشهادة التجريبية؟")) {
                    revoke(x);
                    refresh();
                  }
                }}
              >
                إلغاء الشهادة
              </button>
            )}
          </div>
        ))}
      </section>
    </>
  );
}
function StaffPanel({ refresh }: { refresh: () => void }) {
  const next = names.find((n) => !office.staff.some((m) => m.name === n));
  return (
    <section className="panel">
      <div className="between">
        <h2>الفريق التجريبي</h2>
        {next && (
          <button
            onClick={() => {
              setStaff(office.staff.length, {
                name: next,
                role: "reviewer",
                enabled: true,
              });
              refresh();
            }}
          >
            إضافة موظف تجريبي
          </button>
        )}
      </div>
      <p>
        يمكن تغيير الدور وتعطيل الحسابات التجريبية. حساب المدير الأساسي ثابت.
      </p>
      {office.staff.map((m, i) => (
        <article key={m.name} className="line">
          <div className="between">
            <strong>{m.name}</strong>
            {!i ? (
              <span className="tag">مدير النظام</span>
            ) : (
              <div className="row wraprow">
                <select
                  aria-label={"دور " + m.name}
                  value={m.role}
                  onChange={(e) => {
                    setStaff(i, { ...m, role: e.target.value });
                    refresh();
                  }}
                >
                  {Object.entries(roles)
                    .slice(1)
                    .map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                </select>
                <button
                  className={m.enabled ? "danger" : "soft"}
                  onClick={() => {
                    setStaff(i, { ...m, enabled: !m.enabled });
                    refresh();
                  }}
                >
                  {m.enabled ? "تعطيل" : "تفعيل"}
                </button>
              </div>
            )}
          </div>
          <small>
            {roles[m.role].access.map((z) => pages[z][0]).join(" • ")}
          </small>
        </article>
      ))}
    </section>
  );
}
export function Admin({
  zone,
  filter,
}: {
  zone: string;
  filter: string | null;
}) {
  const [, refresh] = useReducer((n) => n + 1, 0);
  const [expanded, expand] = useState(false);
  const active = zones.find((z) => z === zone) ?? roles[actor().role].access[0];
  return (
    <div className="workspace">
      <aside className="rail">
        <h2>
          <Building2 /> مساحة العرض
        </h2>
        <small>إدارة المعهد • محاكاة</small>
        <button
          className="rail-toggle"
          aria-controls="admin-links"
          aria-expanded={expanded}
          onClick={() => expand(!expanded)}
        >
          <LayoutDashboard /> قائمة الإدارة <ChevronDown />
        </button>
        <div id="admin-links">
          {zones.filter(allowed).map((z) => {
            const [label, Icon] = pages[z];
            return (
              <a
                key={z}
                aria-current={active === z ? "page" : undefined}
                href={url(z)}
                onClick={() => expand(false)}
              >
                <Icon />
                {label}
              </a>
            );
          })}
        </div>
        <a href="#/">
          واجهة الزائر <ChevronLeft />
        </a>
      </aside>
      <div className="desk">
        <div className="between">
          <h1>{pages[active][0]}</h1>
          <label>
            محاكاة دور الموظف
            <select
              value={office.actor}
              onChange={(e) => {
                switchStaff(+e.target.value);
                location.hash = url(roles[actor().role].access[0]);
                refresh();
              }}
            >
              {office.staff.map(
                (s, i) =>
                  s.enabled && (
                    <option key={i} value={i}>
                      {s.name} • {roles[s.role].label}
                    </option>
                  ),
              )}
            </select>
          </label>
        </div>
        <Notice />
        {!allowed(active) ? (
          <div className="panel" role="alert">
            هذه الصفحة خارج صلاحيات الدور التجريبي الحالي.
          </div>
        ) : (
          <>
            {active === "overview" && <Overview />}
            {(active === "requests" || active === "overview") && (
              <Requests
                initial={filter !== null && states[+filter] ? +filter : -1}
                refresh={refresh}
              />
            )}
            {active === "overview" && <Activity limit={4} />}
            {active === "activity" && <Activity />}
            {active === "courses" && <Programs />}
            {active === "posts" && <Posts />}
            {active === "reports" && <Reports />}
            {active === "certificates" && <Certificates refresh={refresh} />}
            {active === "staff" && <StaffPanel refresh={refresh} />}
          </>
        )}
      </div>
    </div>
  );
}
