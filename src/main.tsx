import { createRoot } from "react-dom/client";
import { useState, useEffect, useRef } from "react";
import {
  Menu,
  X,
  Search,
  UserRoundPlus,
  Building2,
  ChartNoAxesCombined,
  UsersRound,
  Landmark,
  Monitor,
  BriefcaseBusiness,
  MapPin,
  Facebook,
  LayoutDashboard,
  RotateCcw,
  BookOpen,
  CalendarDays,
  ArrowUpLeft,
  Info,
  GraduationCap,
  Check,
} from "lucide-react";
import entrance from "../hero-image.jpg?inline";
import logo from "../logo.jpg?inline";
import {
  about,
  services,
  address,
  mapLink,
  facebook,
  articles,
  tracks,
  docs,
} from "./data";
import {
  office,
  courses,
  visibleCourses,
  courseBy,
  remaining,
  reset,
  read,
  status,
} from "./store";
import { Register, Tracking } from "./Flows";
import { Admin } from "./Admin";
import { Calendar, Account, Verify, Services } from "./Portal";
import { arrow } from "./ui";
import "@fontsource-variable/cairo";
import "./style.css";
import "./office.css";
const nav = [
  ["", "الرئيسية"],
  ["about", "عن المعهد"],
  ["programs", "البرامج التدريبية"],
  ["study", "الدراسة بالمعهد"],
  ["news", "الأخبار"],
  ["contact", "تواصل معنا"],
];
const icons = [
  Landmark,
  UsersRound,
  ChartNoAxesCombined,
  Monitor,
  BriefcaseBusiness,
];
function Brand() {
  return (
    <a className="brand" href="#/">
      <span className="logo-mark">
        <img src={logo} alt="" />
      </span>
      <span>
        المعهد الوطني للإدارة
        <small lang="en">National Institute of Administration</small>
      </span>
    </a>
  );
}
function Header({ route }: { route: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const links = nav.map(([url, name]) => (
    <a
      key={url}
      aria-current={route === url ? "page" : undefined}
      href={"#/" + url}
      onClick={() => ref.current?.close()}
    >
      {name}
    </a>
  ));
  return (
    <>
      <div className="bar">
        <Info size={15} />
        نسخة تجريبية للعرض فقط • لا تُدخل بيانات حقيقية
      </div>
      <header className="wrap">
        <Brand />
        <nav>{links}</nav>
        <a href="#/track" className="btn">
          <Search />
          متابعة طلب
        </a>
        <button
          className="menu soft"
          aria-label="القائمة"
          onClick={() => ref.current?.showModal()}
        >
          <Menu />
        </button>
        <dialog ref={ref} aria-label="القائمة">
          <button
            className="soft"
            aria-label="إغلاق"
            onClick={() => ref.current?.close()}
          >
            <X />
          </button>
          {links}
          <Services close={() => ref.current?.close()} />
          <a href="#/track" onClick={() => ref.current?.close()}>
            متابعة طلب
          </a>
        </dialog>
      </header>
    </>
  );
}
function Choices({ id = "" }: { id?: string }) {
  return (
    <div className="wrap grid two choices">
      {[UserRoundPlus, Building2].map((Icon, i) => (
        <a key={i} href={"#/" + (i ? "org" : "person") + "/" + id}>
          <i>
            <Icon />
          </i>
          <div>
            <strong>{i ? "تسجيل الجهات" : "تسجيل الأفراد"}</strong>
            <span>
              {i ? "سجّل جهتك ورشّح موظفيك" : "أنشئ ملفك واختر برنامجك"}
            </span>
          </div>
          {arrow}
        </a>
      ))}
    </div>
  );
}
function Cards({ list, query = "" }: { list: typeof courses; query?: string }) {
  return (
    <div className="grid">
      {list.map((c) => {
        const Icon = icons[+c.id - 1] ?? BookOpen;
        return (
          <a
            className="panel card"
            key={c.id}
            href={"#/programs/" + c.id + query}
          >
            <div className="between">
              <i>
                <Icon />
              </i>
              <small>{c.cat}</small>
            </div>
            <h3>{c.title}</h3>
            <p>{c.desc}</p>
            <div className="between line">
              <small
                className={c.session && !remaining(c.id) ? "full" : undefined}
              >
                {c.session?.date && remaining(c.id)
                  ? "موعد تجريبي • " + c.session.date
                  : c.session
                    ? "مكتمل العدد"
                    : "مؤرشف"}
              </small>
              {arrow}
            </div>
          </a>
        );
      })}
    </div>
  );
}
function News({ limit }: { limit?: number }) {
  const posts = office.posts.filter((a) => a.published).slice(0, limit);
  return (
    <>
      {!posts.length && <p>لا توجد أخبار منشورة حاليًا.</p>}
      {posts.map((a) => (
        <a className="item" key={a.id} href={"#/news/" + a.id}>
          <small>
            {a.date} • {a.category}
            {a.source === "demo" ? " تجريبي" : ""}
          </small>
          <strong>{a.title}</strong>
          {arrow}
        </a>
      ))}
    </>
  );
}
function Home() {
  return (
    <>
      <div className="hero">
        <div className="wrap">
          <div className="copy">
            <div className="eyebrow">المعهد الوطني للإدارة • ليبيا</div>
            <h1>
              طوّر مهاراتك في الإدارة
              <br />
              والعمل المؤسسي
            </h1>
            <p>
              استكشف البرامج التدريبية، أو سجّل جهتك لترشيح الموظفين ومتابعة
              طلباتهم.
            </p>
            <div className="row">
              <a className="btn orange" href="#/programs">
                تصفّح البرامج {arrow}
              </a>
              <a className="btn outline" href="#/track">
                <Search />
                متابعة طلب
              </a>
            </div>
          </div>
          <img
            className="entrance"
            src={entrance}
            alt="واجهة المعهد الوطني للإدارة ولوحة المدخل"
            width="1599"
            height="984"
            fetchPriority="high"
          />
        </div>
      </div>
      <Choices />
      <Services />
      <section className="wrap home">
        <div className="between">
          <h2>البرامج التدريبية</h2>
          <a href="#/programs">جميع البرامج {arrow}</a>
        </div>
        <Cards list={visibleCourses().slice(0, 3)} />
        <div className="study">
          <GraduationCap />
          <h2>الدراسة بالمعهد</h2>
          {tracks.map((t, i) => (
            <a key={t} href={"#/study/" + i}>
              {t} {arrow}
            </a>
          ))}
        </div>
        <div className="between">
          <h2>أخبار المعهد</h2>
          <a href="#/news">جميع الأخبار {arrow}</a>
        </div>
        <News limit={3} />
      </section>
    </>
  );
}
const norm = (s: string) =>
  s
    .replace(/[ً-ٟـٰ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .trim()
    .toLowerCase();
function Catalog({ query }: { query: string }) {
  const params = new URLSearchParams(query);
  const [q, cat, state] = ["q", "cat", "state"].map((k) => params.get(k) || "");
  function update(k: string, v: string) {
    if (v) params.set(k, v);
    else params.delete(k);
    history.replaceState(null, "", "#/programs?" + params);
    window.dispatchEvent(new Event("hashchange"));
  }
  const visible = visibleCourses().filter(
    (c) =>
      norm(c.title + " " + c.desc).includes(norm(q)) &&
      (!cat || cat === c.cat) &&
      (!state ||
        state === (c.session && !remaining(c.id) ? "مكتمل العدد" : c.status)),
  );
  return (
    <section className="wrap page">
      <div className="between">
        <h1>البرامج التدريبية</h1>
        <a href="#/calendar">
          <CalendarDays />
          التقويم التدريبي
        </a>
      </div>
      <p>موضوعات أرشيفية ونماذج مقترحة. المواعيد والمقاعد للتجربة فقط.</p>
      <div className="filters">
        <input
          type="search"
          aria-label="بحث"
          placeholder="ابحث عن برنامج تدريبي"
          value={q}
          onChange={(e) => update("q", e.target.value)}
        />
        {[
          ["cat", "جميع المجالات", cat, ...new Set(courses.map((c) => c.cat))],
          [
            "state",
            "جميع الحالات",
            state,
            ...new Set(courses.map((c) => c.status)),
          ],
        ].map(([k, title, v, ...opts]) => (
          <select
            key={k}
            aria-label={title}
            value={v}
            onChange={(e) => update(k, e.target.value)}
          >
            <option value="">{title}</option>
            {opts.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ))}
        <a href="#/programs">مسح الفلاتر</a>
      </div>
      {visible.length ? (
        <Cards list={visible} query={query} />
      ) : (
        <p role="status">
          لا توجد نتائج مطابقة. جرّب كلمة أخرى أو امسح الفلاتر.
        </p>
      )}
    </section>
  );
}
function Detail({ c, query }: { c: (typeof courses)[number]; query: string }) {
  return (
    <section className="wrap page">
      <a href={"#/programs" + query}>البرامج التدريبية / {c.cat}</a>
      <h1>{c.title}</h1>
      <p>{c.desc}</p>
      <div className="split">
        <div className="panel">
          <h3>الفئة المستهدفة</h3>
          {c.who}
          <h3>مخرجات التعلّم المقترحة</h3>
          {c.goals.map((g) => (
            <p key={g}>
              <Check /> {g}
            </p>
          ))}
          <small>
            {c.source === "demo"
              ? "محتوى تجريبي"
              : "تاريخ الخبر في الأرشيف • " + c.date}
          </small>
        </div>
        <aside className="panel summary">
          {remaining(c.id) ? (
            <>
              <span className="tag">موعد تجريبي</span>
              <h3>
                <CalendarDays /> {c.session.date}
              </h3>
              <p>
                يوميًا •{" "}
                <bdi dir="ltr">
                  {c.session.from} – {c.session.to}
                </bdi>
              </p>
              <p>
                <MapPin />
                الفرناج، طرابلس
              </p>
              <strong>المقاعد المتاحة للتجربة • {remaining(c.id)}</strong>
            </>
          ) : (
            <h3>{c.session ? "مكتمل العدد" : "مؤرشف"}</h3>
          )}
        </aside>
      </div>
      {remaining(c.id) > 0 && (
        <>
          <h2>خيارات التسجيل</h2>
          <Choices id={c.id} />
        </>
      )}
    </section>
  );
}
function Archived() {
  return (
    <>
      <p className="tag pending">
        إعلان سابق • راجع المعهد لمعرفة شروط الفصل القادم
      </p>
      <h3>مستندات الإعلان السابق</h3>
      <ul>
        {docs.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      <p>
        أرقام الاستفسارات الدراسية بقسم التنمية الوظيفية الواردة في إعلان 29
        أكتوبر 2026 فقط • <bdi>0925810717</bdi> و <bdi>0915408238</bdi>
      </p>
    </>
  );
}
function Contact() {
  return (
    <>
      <p>
        <MapPin /> {address}
      </p>
      <p>بجوار جهاز المباحث الجنائية</p>
      <a href={mapLink}>
        عرض الموقع على الخريطة <ArrowUpLeft />
      </a>
      <br />
      <a href={facebook}>
        صفحة المعهد على فيسبوك <ArrowUpLeft />
      </a>
    </>
  );
}
function Page({ path, query }: { path: string; query: string }) {
  const [route, id = ""] = path.split("/"),
    c = courseBy(id),
    a = office.posts.find((x) => x.id === id && x.published),
    r = read().find((x) => x.id === id);
  if (!route) return <Home />;
  if (route === "programs")
    return c && visibleCourses().includes(c) ? (
      <Detail c={c} query={query} />
    ) : (
      <Catalog query={query} />
    );
  if (route === "person" || route === "org")
    return (
      <Register
        kind={route}
        selected={id}
        initial={read().find(
          (x) => x.id === new URLSearchParams(query).get("from"),
        )}
      />
    );
  if (route === "edit" && r && status(r) === 2)
    return <Register kind={r.kind} selected={r.course} edit={r} />;
  if (route === "track" || route === "done")
    return <Tracking id={id} done={route === "done"} />;
  if (route === "admin")
    return (
      <Admin zone={id} filter={new URLSearchParams(query).get("status")} />
    );
  if (route === "calendar") return <Calendar />;
  if (route === "account") return <Account id={id} />;
  if (route === "verify") return <Verify code={id} />;
  return (
    <section className="wrap page prose">
      <a href="#/">الرئيسية /</a>
      <h1>
        {route === "news" && a
          ? a.title
          : nav.find((n) => n[0] === route)?.[1] || "الصفحة غير متاحة"}
      </h1>
      {route === "about" && (
        <>
          <p>{about}</p>
          <h2>مجالات العمل</h2>
          {services.map((s) => (
            <p key={s}>{s}</p>
          ))}
        </>
      )}
      {route === "news" &&
        (a ? (
          <>
            <small>
              {a.date} • {a.category} •{" "}
              {a.source === "demo" ? "محتوى تجريبي" : "الأرشيف"}
            </small>
            <p>{a.body}</p>
            {id === "2" && <Archived />}
            <a href="#/news">جميع الأخبار {arrow}</a>
          </>
        ) : (
          <News />
        ))}
      {route === "contact" && <Contact />}
      {route === "study" && (
        <>
          <div className="row">
            {tracks.map((t, i) => (
              <a
                className={"btn " + (i === Number(id === "1") ? "" : "soft")}
                key={i}
                href={"#/study/" + i}
              >
                {t}
              </a>
            ))}
          </div>
          <div className="panel">
            <BookOpen />
            <h2>{tracks[Number(id === "1")]}</h2>
            <p>{articles[1].body}</p>
            <p>{id === "1" ? docs[2] : docs[1]} ضمن متطلبات خريف 2026.</p>
            {office.posts.some((p) => p.id === "2" && p.published) && (
              <a href="#/news/2">
                إعلان سابق • راجع المعهد لمعرفة شروط الفصل القادم {arrow}
              </a>
            )}
          </div>
          <p>لا يتوفر قبول دراسي إلكتروني في نسخة العرض.</p>
        </>
      )}
    </section>
  );
}
function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-links">
          <div className="footer-contact">
            <Brand />
            <a href={mapLink}>
              <MapPin aria-hidden="true" />
              {address}
              <ArrowUpLeft aria-hidden="true" />
            </a>
            <a href={facebook}>
              <Facebook aria-hidden="true" />
              صفحة المعهد على فيسبوك
              <ArrowUpLeft aria-hidden="true" />
            </a>
          </div>
          <div>
            <h2>روابط سريعة</h2>
            <a href="#/programs">البرامج التدريبية</a>
            <a href="#/calendar">التقويم التدريبي</a>
            <a href="#/study">الدراسة بالمعهد</a>
            <a href="#/news">الأخبار والإعلانات</a>
          </div>
          <div>
            <h2>خدمات المستفيدين</h2>
            <a href="#/account">لوحة المستفيد</a>
            <a href="#/track">متابعة طلب</a>
            <a href="#/verify">التحقق من شهادة</a>
            <a href="#/contact">تواصل معنا</a>
          </div>
        </div>
        <div className="footer-base">
          <small>© {new Date().getFullYear()} المعهد الوطني للإدارة</small>
          <div>
            <a href="#/admin">
              <LayoutDashboard aria-hidden="true" />
              مساحة العرض
            </a>
            <button type="button" onClick={reset}>
              <RotateCcw aria-hidden="true" />
              إعادة ضبط العرض
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
function App() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const change = () => setHash(location.hash);
    addEventListener("hashchange", change);
    return () => removeEventListener("hashchange", change);
  }, []);
  const [path, q] = hash.slice(2).split("?");
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector("main")?.focus({ preventScroll: true });
  }, [path]);
  return (
    <>
      <Header route={path.split("/")[0]} />
      <main tabIndex={-1}>
        <Page
          path={path}
          key={path === "admin/requests" ? hash : path}
          query={q ? "?" + q : ""}
        />
      </main>
      <Footer />
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
