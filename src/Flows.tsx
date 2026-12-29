import { useState, useRef, useEffect } from "react";
import {
  WandSparkles,
  Trash2,
  Plus,
  CheckCircle2,
  Printer,
  X,
  Search,
} from "lucide-react";
import { fields, names } from "./data";
import {
  hiddenIds,
  courses,
  office,
  read,
  save,
  remaining,
  status,
  states,
  sample,
  courseBy,
  type Entry,
  type Kind,
} from "./store";
import { Details, Summary, Notice, arrow, StatusBadge } from "./ui";
const track = (id: string) => "#/track/" + id;
const scroll = () => {
  window.scrollTo(0, 0);
  requestAnimationFrame(() =>
    document.querySelector<HTMLElement>("main h1")?.focus(),
  );
};
export function Register({
  kind,
  selected,
  edit,
  initial,
}: {
  kind: Kind;
  selected: string;
  edit?: Entry;
  initial?: Entry;
}) {
  const org = kind === "org";
  const [step, setStep] = useState(0),
    [errors, setErrors] = useState<string[]>([]),
    [msg, setMsg] = useState("");
  const [r, set] = useState<Entry>(
    edit ?? {
      kind,
      profile: initial?.kind === kind ? initial.profile : {},
      course:
        !hiddenIds().includes(selected) && remaining(selected) > 0
          ? selected
          : "",
      id: "",
      people: [],
      history: [],
    },
  );
  const lock = useRef(false);
  const list = Object.entries(fields[kind]),
    count = remaining(r.course, r.id);
  function move(n: number) {
    setMsg("");
    setErrors([]);
    setStep(n);
    scroll();
  }
  function fail(m: string, id = "error") {
    setMsg(m);
    requestAnimationFrame(() => document.getElementById(id)?.focus());
  }
  function next() {
    if (!step) {
      const missing = list.filter(([k]) => !r.profile[k]).map(([k]) => k);
      setErrors(missing);
      if (missing.length)
        return fail("يرجى استكمال الحقول المحددة.", missing[0]);
    }
    if (step && r.course) {
      if (org && (!r.people.length || r.people.includes("")))
        return fail(
          "اختر اسمًا لكل موظف قبل المتابعة.",
          r.people.length ? "row" + r.people.indexOf("") : "add",
        );
      if (Math.max(1, r.people.length) > count)
        return fail("عدد المقاعد المتاحة غير كافٍ.");
    }
    if (step < 2) return move(step + 1);
    if (lock.current) return;
    if (r.id && status(read().find((x) => x.id === r.id)!) !== 2)
      return fail("تعذر تعديل هذا الطلب.");
    lock.current = true;
    location.hash =
      "/done/" +
      save(r, 0, r.id ? "أعيد الإرسال بعد التعديل" : "تم استلام الطلب");
  }
  function people(arr: string[]) {
    if (arr.length > count) return fail("تجاوزت عدد المقاعد المتاحة.");
    const filled = arr.filter(Boolean);
    if (new Set(filled).size !== filled.length)
      return fail("لا يمكن ترشيح الموظف نفسه مرتين.");
    setMsg("");
    set({ ...r, people: arr });
  }
  return (
    <section className="wrap page">
      <h1 tabIndex={-1}>{org ? "تسجيل الجهات" : "تسجيل الأفراد"}</h1>
      <Notice />
      {edit && <p className="error">سبب التعديل • {edit.history[0].note}</p>}
      <div className="steps">
        {[
          org ? "بيانات الجهة" : "الملف الشخصي",
          org ? "الترشيحات" : "البرنامج",
          "المراجعة",
        ].map((v, i) => (
          <span
            key={v}
            aria-current={step === i ? "step" : undefined}
            className={step >= i ? "now" : ""}
          >
            <b>{i + 1}</b>
            {v}
          </span>
        ))}
      </div>
      <div className="split">
        <div className="panel">
          {msg && (
            <div role="alert" tabIndex={-1} className="error" id="error">
              {msg}
            </div>
          )}
          {step === 0 ? (
            <>
              <div className="between">
                <h2>{org ? "بيانات الجهة والمنسق" : "البيانات الشخصية"}</h2>
                <button
                  className="soft"
                  onClick={() => {
                    set({ ...r, profile: sample(kind) });
                    setErrors([]);
                    setMsg("");
                  }}
                >
                  <WandSparkles />
                  تعبئة بيانات تجريبية
                </button>
              </div>
              <div className="grid two">
                {list.map(([k, [label, options]]) => (
                  <label key={k}>
                    {label}
                    <select
                      id={k}
                      aria-invalid={errors.includes(k)}
                      value={r.profile[k] || ""}
                      onChange={(e) => {
                        set({
                          ...r,
                          profile: { ...r.profile, [k]: e.target.value },
                        });
                        setErrors(errors.filter((x) => x !== k));
                      }}
                    >
                      <option value="">اختر من القائمة</option>
                      {options.map((x: string) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                    {errors.includes(k) && (
                      <small className="error">هذا الحقل مطلوب</small>
                    )}
                  </label>
                ))}
              </div>
            </>
          ) : step === 1 ? (
            <>
              <h2>
                اختيار البرنامج <small>اختياري</small>
              </h2>
              <label>
                موعد تجريبي • طرابلس
                <select
                  value={r.course}
                  onChange={(e) => {
                    set({
                      ...r,
                      course: e.target.value,
                      people: e.target.value ? r.people : [],
                    });
                    setMsg("");
                  }}
                >
                  <option value="">تسجيل ملف فقط</option>
                  {courses
                    .filter(
                      (c) =>
                        (!hiddenIds().includes(c.id) ||
                          edit?.course === c.id) &&
                        remaining(c.id, r.id) > 0,
                    )
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} • {c.session.date}
                      </option>
                    ))}
                </select>
              </label>
              {org && r.course && (
                <>
                  <div className="between">
                    <h3>ترشيح الموظفين</h3>
                    <button
                      className="soft"
                      onClick={() =>
                        people([
                          ...r.people.filter(Boolean),
                          ...names.slice(4, 6),
                        ])
                      }
                    >
                      <WandSparkles />
                      إضافة قائمة تجريبية
                    </button>
                  </div>
                  {r.people.map((v, i) => (
                    <div className="row" key={i}>
                      <select
                        id={"row" + i}
                        aria-label={"الموظف " + (i + 1)}
                        value={v}
                        onChange={(e) =>
                          people(
                            r.people.map((x, j) =>
                              i === j ? e.target.value : x,
                            ),
                          )
                        }
                      >
                        <option value="">اختر موظفًا</option>
                        {names.map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                      </select>
                      <button
                        className="danger"
                        aria-label="حذف الموظف"
                        onClick={() =>
                          people(r.people.filter((_, j) => i !== j))
                        }
                      >
                        <Trash2 />
                      </button>
                    </div>
                  ))}
                  <button
                    id="add"
                    className="plain"
                    onClick={() => people([...r.people, ""])}
                  >
                    <Plus />
                    إضافة موظف
                  </button>
                </>
              )}
            </>
          ) : (
            <>
              <h2>مراجعة الطلب</h2>
              <Details r={r} />
            </>
          )}
          <div className="between actions">
            <button onClick={next}>
              {step === 2
                ? r.id
                  ? "إعادة إرسال الطلب"
                  : "تأكيد التسجيل"
                : step === 1
                  ? "مراجعة الطلب"
                  : "التالي"}
              {arrow}
            </button>
            {step > 0 && (
              <button className="plain" onClick={() => move(step - 1)}>
                السابق
              </button>
            )}
          </div>
        </div>
        <Summary r={r} />
      </div>
    </section>
  );
}
function History({ r }: { r: Entry }) {
  return (
    <>
      <h3>سجل الطلب</h3>
      {r.history.map((h, i) => (
        <div className="line" key={i}>
          <StatusBadge value={h.status} /> • <bdi>{h.time}</bdi>
          <div>{h.note}</div>
        </div>
      ))}
    </>
  );
}
export function Tracking({ id, done }: { id: string; done: boolean }) {
  const [code, set] = useState(id);
  const r = read().find((x) => x.id === id);
  return (
    <section className="wrap page">
      <h1>{done && r ? "تم استلام طلبك التجريبي" : "متابعة طلب"}</h1>
      <Notice />
      {!done && (
        <form
          className="row find"
          onSubmit={(e) => {
            e.preventDefault();
            location.hash = track(
              /^NIA-[A-Z0-9]+$/.test(code) ? code : "unknown",
            );
          }}
        >
          <input
            aria-label="رقم الطلب"
            dir="ltr"
            placeholder="NIA-1000"
            required
            value={code}
            onChange={(e) => set(e.target.value.trim().toUpperCase())}
          />
          <button>
            <Search />
            بحث
          </button>
        </form>
      )}
      {!r ? (
        id ? (
          <p role="alert">
            لم نجد هذا الطلب. تحقّق من الرقم في علامة التبويب نفسها.
          </p>
        ) : (
          <p>
            أدخل رقم التأكيد أو جرّب <a href={track("NIA-1000")}>NIA-1000</a>
          </p>
        )
      ) : (
        <div className="split">
          <div className="panel">
            <div className="between">
              <h2>
                <CheckCircle2 /> <bdi>{r.id}</bdi>
              </h2>
              <StatusBadge value={status(r)} />
            </div>
            {done ? (
              <div className="row">
                <a className="btn" href={track(id)}>
                  متابعة الطلب {arrow}
                </a>
                <button className="soft" onClick={() => window.print()}>
                  <Printer />
                  طباعة
                </button>
              </div>
            ) : (
              <>
                <History r={r} />
                {status(r) === 2 ? (
                  <a className="btn" href={"#/edit/" + id}>
                    تعديل الطلب
                  </a>
                ) : (
                  <p>
                    {
                      [
                        "احتفظ برقم الطلب وراجع حالته هنا لاحقًا.",
                        "اكتملت الموافقة التجريبية. يمكنك طباعة النتيجة.",
                        "",
                        "أُغلق الطلب. يمكنك إنشاء ملف جديد من الرئيسية.",
                      ][status(r)]
                    }
                  </p>
                )}
                <button className="plain" onClick={() => window.print()}>
                  <Printer />
                  طباعة
                </button>
              </>
            )}
            <Details r={r} />
            <a href={"#/account/" + r.id}>
              لوحة {r.kind === "org" ? "الجهة" : "الفرد"} {arrow}
            </a>
            {office.certs
              .filter((x) => x.entry === r.id && !x.revoked)
              .map((x) => (
                <div key={x.code}>
                  <a href={"#/verify/" + x.code}>شهادة تجريبية • {x.name}</a>
                </div>
              ))}
          </div>
          <Summary r={r} />
        </div>
      )}
    </section>
  );
}
function Drawer({ r, close }: { r: Entry; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null),
    [reason, set] = useState(""),
    [err, error] = useState(false);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  function decide(s: number) {
    if (s === 2 && !reason) {
      error(true);
      document.getElementById("reason")?.focus();
      return;
    }
    save(r, s, s === 2 ? reason : "");
    ref.current?.close();
  }
  return (
    <dialog ref={ref} onClose={close} aria-label="مراجعة الطلب">
      <div className="between">
        <h2>{r.id}</h2>
        <button
          className="soft"
          aria-label="إغلاق"
          onClick={() => ref.current?.close()}
        >
          <X />
        </button>
      </div>
      <Details r={r} />
      <Summary r={r} />
      <History r={r} />
      {status(r) === 0 && (
        <>
          <label>
            سبب طلب التعديل
            <select
              id="reason"
              value={reason}
              onChange={(e) => set(e.target.value)}
            >
              <option value="">اختر السبب</option>
              <option>يرجى مراجعة بيانات الملف</option>
              <option>يرجى تعديل اختيار البرنامج</option>
              {r.people.length > 0 && (
                <option>يرجى مراجعة أسماء المرشحين</option>
              )}
            </select>
          </label>
          {err && !reason && (
            <div role="alert" className="error">
              حدّد سبب التعديل
            </div>
          )}
          <div className="row wraprow">
            <button onClick={() => decide(1)}>قبول</button>
            <button className="soft" onClick={() => decide(2)}>
              طلب تعديل
            </button>
            <button className="danger" onClick={() => decide(3)}>
              رفض
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
export function Requests({
  initial = -1,
  refresh,
}: {
  initial?: number;
  refresh: () => void;
}) {
  const [filter, change] = useState(initial),
    [kind, setKind] = useState(""),
    [active, open] = useState<Entry>();
  const rows = read().filter((x) => !kind || x.kind === kind);
  return (
    <section className="requests">
      <h2>طلبات التسجيل</h2>
      <div className="between">
        <div className="row wraprow">
          {["الكل", ...states].map((s, i) => (
            <button
              key={s}
              className={filter === i - 1 ? "" : "soft"}
              onClick={() => change(i - 1)}
            >
              {s} ({rows.filter((x) => !i || status(x) === i - 1).length})
            </button>
          ))}
        </div>
        <select
          aria-label="نوع التسجيل"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
        >
          <option value="">جميع الطلبات</option>
          <option value="org">الجهات</option>
          <option value="person">الأفراد</option>
        </select>
      </div>
      <div className="panel">
        {!rows.some((x) => filter < 0 || status(x) === filter) &&
          "لا توجد طلبات"}
        {rows
          .filter((x) => filter < 0 || status(x) === filter)
          .map((x) => (
            <button key={x.id} className="record" onClick={() => open(x)}>
              <bdi>{x.id}</bdi>
              <span>{x.profile.name}</span>
              <span>{courseBy(x.course)?.title || "ملف فقط"}</span>
              <StatusBadge value={status(x)} />
              {arrow}
            </button>
          ))}
      </div>
      {active && (
        <Drawer
          r={active}
          close={() => {
            open(undefined);
            refresh();
          }}
        />
      )}
    </section>
  );
}
