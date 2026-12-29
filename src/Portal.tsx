import { useState, useRef } from "react";
import {
  CalendarDays,
  LayoutDashboard,
  ScanLine,
  Award,
  Printer,
  ChevronRight,
  ChevronLeft,
  Users,
  UserRound,
  ArrowLeft,
} from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import jsQR from "jsqr";
import {
  office,
  visibleCourses,
  read,
  courseBy,
  status,
  remaining,
  type Entry,
  type Kind,
} from "./store";
import { Notice, StatusBadge } from "./ui";
import logo from "../logo.jpg?inline";
export function Services({ close }: { close?: () => void }) {
  return (
    <div className="services wrap">
      <a href="#/account" onClick={close}>
        <LayoutDashboard />
        لوحة المستفيد
      </a>
      <a href="#/calendar" onClick={close}>
        <CalendarDays />
        التقويم التدريبي
      </a>
      <a href="#/verify" onClick={close}>
        <ScanLine />
        التحقق من شهادة
      </a>
    </div>
  );
}
const iso = (d: Date) => d.toISOString().slice(0, 10);
const day = (d: Date, n: number) => new Date(d.valueOf() + n * 86400000);
const month = (d: Date, n = 0) =>
  new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1));
const fmt = (
  d: Date,
  opt: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" },
) => d.toLocaleDateString("ar-LY", { ...opt, timeZone: "UTC" });
export function Calendar() {
  const list = visibleCourses()
    .filter((c) => c.session?.start)
    .sort((a, b) => a.session.start.localeCompare(b.session.start));
  const first = list[0]?.session.start || iso(new Date());
  const [cursor, set] = useState(first),
    [weekly, week] = useState(false),
    [selected, choose] = useState("");
  const anchor = new Date(cursor),
    base = weekly ? anchor : month(anchor),
    start = day(base, -base.getUTCDay());
  const until = weekly ? day(start, 7) : month(anchor, 1);
  const days = Array.from(
    { length: weekly ? 7 : Math.ceil((+until - +start) / 604800000) * 7 },
    (_, i) => day(start, i),
  );
  const matches = list.filter((c) =>
    selected
      ? c.session.start <= selected && c.session.end >= selected
      : c.session.start < iso(until) && c.session.end >= iso(base),
  );
  function move(n: number) {
    set(iso(weekly ? day(anchor, n * 7) : month(anchor, n)));
    choose("");
  }
  return (
    <section className="wrap page">
      <div className="between">
        <h1>التقويم التدريبي</h1>
        <a href="#/programs">
          دليل البرامج <ArrowLeft />
        </a>
      </div>
      <p>مواعيد تجريبية بتوقيت طرابلس. اختر يومًا لاستعراض برامجه.</p>
      <div className="panel">
        <div className="between">
          <div className="row">
            <button
              className="soft"
              aria-label="الفترة السابقة"
              onClick={() => move(-1)}
            >
              <ChevronRight />
            </button>
            <strong aria-live="polite">
              {weekly
                ? fmt(start, { day: "numeric", month: "short" }) +
                  " – " +
                  fmt(day(start, 6), {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : fmt(anchor)}
            </strong>
            <button
              className="soft"
              aria-label="الفترة التالية"
              onClick={() => move(1)}
            >
              <ChevronLeft />
            </button>
          </div>
          <div className="row">
            {["شهري", "أسبوعي"].map((t, i) => (
              <button
                key={t}
                className={weekly === !!i ? "" : "soft"}
                onClick={() => {
                  week(!!i);
                  choose("");
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="calendar">
          {days.slice(0, 7).map((d) => (
            <small key={iso(d)}>{fmt(d, { weekday: "short" })}</small>
          ))}
          {days.map((d) => {
            const key = iso(d),
              events = list.filter(
                (c) => c.session.start <= key && c.session.end >= key,
              );
            return (
              <button
                key={key}
                disabled={!weekly && d.getUTCMonth() !== anchor.getUTCMonth()}
                aria-pressed={key === selected}
                className={events.length ? "event" : ""}
                aria-label={
                  fmt(d, { dateStyle: "long" }) + " • " + events.length
                }
                onClick={() => {
                  set(key);
                  choose(selected === key ? "" : key);
                }}
              >
                {d.getUTCDate()}
                {events.length > 0 && <span>{events.length} برنامج</span>}
              </button>
            );
          })}
        </div>
      </div>
      <div className="between">
        <h2>
          {selected ? fmt(anchor, { dateStyle: "long" }) : "برامج الفترة"}
        </h2>
        <button
          className="plain"
          onClick={() => {
            set(first);
            choose("");
          }}
        >
          أول موعد
        </button>
      </div>
      {!matches.length && <p>لا توجد برامج في الفترة المحددة.</p>}
      {matches.map((c) => (
        <a className="item" key={c.id} href={"#/programs/" + c.id}>
          <small>
            {c.session.date}
            <br />
            <bdi dir="ltr">
              {c.session.from} – {c.session.to}
            </bdi>
          </small>
          <strong>{c.title}</strong>
          <span className={remaining(c.id) ? "tag" : "tag cancelled"}>
            {remaining(c.id)
              ? "المقاعد المتاحة • " + remaining(c.id)
              : "مكتمل العدد"}
          </span>
          <ArrowLeft />
        </a>
      ))}
    </section>
  );
}
const kindLabel = { org: "الجهات", person: "الأفراد" };
export function Account({ id }: { id: string }) {
  const all = read(),
    current = all.find((r) => r.id === id);
  const [kind, set] = useState<Kind>(
    current?.kind ?? (id === "org" ? "org" : "person"),
  );
  const choices = all
    .filter((r) => r.kind === kind)
    .filter(
      (r, i, a) => a.findIndex((x) => x.profile.name === r.profile.name) === i,
    );
  const active = current?.kind === kind ? current : choices[0];
  const rows = active
    ? all.filter(
        (r) => r.kind === kind && r.profile.name === active.profile.name,
      )
    : [];
  const org = kind === "org";
  return (
    <section className="wrap page">
      <div className="between">
        <h1>لوحة {kindLabel[kind]}</h1>
        <div className="row">
          {(["person", "org"] as const).map((k) => (
            <button
              key={k}
              className={k === kind ? "" : "soft"}
              onClick={() => {
                set(k);
                location.hash = "/account/" + k;
              }}
            >
              {k === "org" ? <Users /> : <UserRound />}
              {kindLabel[k]}
            </button>
          ))}
        </div>
      </div>
      <Notice />
      <div className="split account">
        <div>
          {active && (
            <>
              <div className="panel welcome">
                <small>الملف التجريبي</small>
                <h2>{active.profile.name}</h2>
                <bdi>{active.profile.email}</bdi>
                <p>
                  {org ? active.profile.coordinator : active.profile.job} •{" "}
                  {org ? active.profile.sector : active.profile.interest}
                </p>
                <div className="row wraprow">
                  <strong>الطلبات • {rows.length}</strong>
                  <span>
                    المقبولة • {rows.filter((x) => status(x) === 1).length}
                  </span>
                  {org && (
                    <span>
                      الترشيحات •{" "}
                      {rows.reduce((s, x) => s + x.people.length, 0)}
                    </span>
                  )}
                </div>
              </div>
              <h2>{org ? "طلبات الجهة والمرشحون" : "طلباتي وبرامجي"}</h2>
              {rows.map((r) => (
                <RequestCard key={r.id} r={r} />
              ))}
            </>
          )}
          {!active && <p>أنشئ ملفًا تجريبيًا للبدء.</p>}
        </div>
        <aside className="panel summary">
          {active && (
            <label>
              تبديل الملف التجريبي
              <select
                value={active.profile.name}
                onChange={(e) =>
                  (location.hash =
                    "/account/" +
                    choices.find((x) => x.profile.name === e.target.value)?.id)
                }
              >
                {choices.map((x) => (
                  <option key={x.id}>{x.profile.name}</option>
                ))}
              </select>
            </label>
          )}
          <a
            className="btn"
            href={"#/" + kind + (active ? "?from=" + active.id : "")}
          >
            {org ? "ترشيح جديد" : "طلب جديد"} <ArrowLeft />
          </a>
          <a href="#/calendar">
            <CalendarDays />
            التقويم التدريبي
          </a>
          <br />
          <a href="#/verify">
            <Award />
            التحقق من شهادة
          </a>
        </aside>
      </div>
    </section>
  );
}
function RequestCard({ r }: { r: Entry }) {
  const c = courseBy(r.course);
  return (
    <article className="panel request-card">
      <div className="between">
        <bdi>{r.id}</bdi>
        <StatusBadge value={status(r)} />
      </div>
      <h3>{c?.title || "تسجيل ملف فقط"}</h3>
      {c && <p>{c.session.date} • موعد تجريبي</p>}
      {r.people.map((n) => (
        <div key={n} className="line">
          {n}
        </div>
      ))}
      {office.certs
        .filter((x) => x.entry === r.id && !x.revoked)
        .map((x) => (
          <div key={x.code}>
            <a href={"#/verify/" + x.code}>
              <Award />
              شهادة • {x.name}
            </a>
          </div>
        ))}
      {status(r) === 2 && <p className="error">{r.history[0].note}</p>}
      <div className="between">
        <a href={"#/track/" + r.id}>
          سجل الطلب <ArrowLeft />
        </a>
        {status(r) === 2 && (
          <a className="btn" href={"#/edit/" + r.id}>
            تعديل الطلب
          </a>
        )}
      </div>
    </article>
  );
}
export function Verify({ code }: { code: string }) {
  const [input, set] = useState(code),
    [result, show] = useState("");
  const cert = office.certs.find((c) => c.code === code);
  const ref = useRef<HTMLCanvasElement>(null);
  function scan() {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d")!;
    const { width, height } = canvas;
    const decoded = jsQR(
      ctx.getImageData(0, 0, width, height).data,
      width,
      height,
    );
    show(
      decoded && office.certs.some((c) => c.code === decoded.data && !c.revoked)
        ? "تمت قراءة الرمز ومطابقته بسجل العرض"
        : "تعذرت مطابقة الرمز",
    );
  }
  return (
    <section className="wrap page prose verification">
      <h1>التحقق من شهادة</h1>
      <Notice />
      <form
        className="row find"
        onSubmit={(e) => {
          e.preventDefault();
          location.hash =
            "/verify/" + (/^[A-Z0-9-]+$/.test(input) ? input : "unknown");
        }}
      >
        <input
          dir="ltr"
          aria-label="رمز الشهادة"
          required
          value={input}
          placeholder="DEMO-…"
          onChange={(e) => set(e.target.value.trim().toUpperCase())}
        />
        <button>تحقق</button>
      </form>
      <p>
        يحمل رمز QR رقم الشهادة فقط. امسحه بقارئ رموز ثم أدخل الرقم في علامة
        التبويب نفسها للتحقق محليًا.
      </p>
      {!cert && code && (
        <p role="alert">لم يُعثر على هذه الشهادة في سجل العرض.</p>
      )}
      {cert?.revoked && (
        <p role="alert" className="error">
          الشهادة ملغاة • <bdi>{cert.code}</bdi>
        </p>
      )}
      {cert && !cert.revoked && (
        <>
          <div className="certificate">
            <div className="logo-mark brand">
              <img src={logo} alt="" />
            </div>
            <h3>المعهد الوطني للإدارة</h3>
            <strong>نموذج تجريبي غير رسمي • لا يُعتدّ به</strong>
            <h2>شهادة إتمام تدريبية تجريبية</h2>
            <p>اسم المتدرب</p>
            <h2>{cert.name}</h2>
            <p>{cert.title}</p>
            <div>{cert.period}</div>
            <QRCodeCanvas
              ref={ref}
              size={180}
              marginSize={4}
              value={cert.code}
              title="رمز الشهادة التجريبي"
            />
            <bdi>{cert.code}</bdi>
            <div>تاريخ المحاكاة • {cert.issued}</div>
            <span className="tag">مسجّلة في جلسة العرض</span>
          </div>
          <div className="row wraprow tools">
            <button onClick={scan}>
              <ScanLine />
              قراءة الرمز والتحقق
            </button>
            <button className="soft" onClick={() => window.print()}>
              <Printer />
              طباعة الشهادة
            </button>
          </div>
          <p role="status">{result}</p>
        </>
      )}
    </section>
  );
}
