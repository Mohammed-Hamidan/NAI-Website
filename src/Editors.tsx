import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Pencil, Plus } from "lucide-react";
import {
  courses,
  office,
  hiddenIds,
  toggleCourse,
  saveCourse,
  savePost,
  reserved,
  type Course,
  type Post,
} from "./store";
const date = (value: string) =>
  new Date(value).toLocaleDateString("ar-LY", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
const code = () => crypto.randomUUID().slice(0, 8);
const blank = {
  id: "",
  title: "",
  desc: "",
  goals: ["", ""],
  cat: "الإدارة",
  who: "",
  date: "",
  status: "متاح للتجربة",
  source: "demo",
  session: {
    start: "",
    end: "",
    date: "",
    cap: 12,
    from: "09:00",
    to: "12:00",
  },
};
function field(data: FormData, k: string) {
  return String(data.get(k) ?? "").trim();
}
function Controls({ cancel }: { cancel: () => void }) {
  return (
    <div className="row actions">
      <button>حفظ التغييرات</button>
      <button type="button" className="plain" onClick={cancel}>
        إلغاء
      </button>
    </div>
  );
}
export function Programs() {
  const [active, edit] = useState<Course>(),
    [message, set] = useState("");
  function start(c: Course) {
    set("");
    edit(c);
    window.scrollTo(0, 0);
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!active) return;
    const data = new FormData(e.currentTarget),
      get = (k: string) => field(data, k);
    const title = get("title"),
      desc = get("desc"),
      who = get("who"),
      goals = get("goals")
        .split("\n")
        .map((g) => g.trim())
        .filter(Boolean);
    const start = get("start"),
      end = get("end"),
      cap = Number(get("cap"));
    if (!title || !desc || !who || !goals.length)
      return set("استكمل محتوى البرنامج.");
    if (start > end)
      return set("يجب أن يسبق تاريخ البداية تاريخ النهاية أو يطابقه.");
    if (get("from") >= get("to"))
      return set("يجب أن يسبق وقت البداية وقت النهاية.");
    if (active.id && cap < reserved(active.id))
      return set("لا يمكن تقليل السعة عن عدد المقاعد المحجوزة.");
    const id = active.id || code();
    saveCourse({
      ...active,
      title,
      id,
      cat: get("cat"),
      desc,
      who,
      goals,
      source: "demo",
      status: "متاح للتجربة",
      session: {
        start,
        end,
        cap,
        from: get("from"),
        to: get("to"),
        date: start === end ? date(start) : date(start) + " – " + date(end),
      },
    });
    if (!active.id && !get("published")) toggleCourse(id);
    edit(undefined);
    set("تم حفظ البرنامج.");
    window.scrollTo(0, 0);
  }
  if (active)
    return (
      <form className="panel editor" onSubmit={submit}>
        <h2>{active.id ? "تعديل البرنامج" : "برنامج جديد"}</h2>
        <label>
          اسم البرنامج
          <input
            name="title"
            required
            maxLength={90}
            defaultValue={active.title}
          />
        </label>
        <label>
          المجال
          <select name="cat" defaultValue={active.cat}>
            {[...new Set(courses.map((c) => c.cat))].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          وصف البرنامج
          <textarea
            name="desc"
            required
            maxLength={500}
            defaultValue={active.desc}
          />
        </label>
        <label>
          الفئة المستهدفة
          <input
            name="who"
            required
            maxLength={130}
            defaultValue={active.who}
          />
        </label>
        <label>
          مخرجات التعلّم • مخرج في كل سطر
          <textarea
            name="goals"
            required
            maxLength={450}
            defaultValue={active.goals.join("\n")}
          />
        </label>
        <div className="grid two">
          <label>
            تاريخ البداية
            <input
              type="date"
              name="start"
              min="2000-01-01"
              max="2099-12-31"
              required
              defaultValue={active.session?.start}
            />
          </label>
          <label>
            تاريخ النهاية
            <input
              type="date"
              min="2000-01-01"
              max="2099-12-31"
              name="end"
              required
              defaultValue={active.session?.end}
            />
          </label>
          <label>
            وقت البداية اليومي
            <input
              type="time"
              name="from"
              required
              defaultValue={active.session?.from ?? "09:00"}
            />
          </label>
          <label>
            وقت النهاية اليومي
            <input
              type="time"
              name="to"
              required
              defaultValue={active.session?.to ?? "12:00"}
            />
          </label>
        </div>
        <label>
          عدد المقاعد
          <input
            name="cap"
            type="number"
            min={1}
            max={10000}
            required
            defaultValue={active.session?.cap || 12}
          />
        </label>
        <small>محجوز • {reserved(active.id)} | الفرناج، طرابلس</small>
        {!active.id && (
          <label className="check">
            <input type="checkbox" name="published" defaultChecked />
            نشر في دليل العرض والتقويم
          </label>
        )}
        {message && (
          <p className="error" role="alert">
            {message}
          </p>
        )}
        <Controls
          cancel={() => {
            edit(undefined);
            set("");
          }}
        />
      </form>
    );
  return (
    <>
      <div className="between toolbar">
        <p>البرامج والمواعيد التجريبية • {courses.length}</p>
        <button onClick={() => start(blank)}>
          <Plus />
          برنامج جديد
        </button>
      </div>
      <p role="status">{message}</p>
      {courses.map((c) => {
        const hidden = hiddenIds().includes(c.id);
        return (
          <article key={c.id} className="panel management">
            <div className="between">
              <span className={hidden ? "tag pending" : "tag"}>
                {hidden ? "مخفي" : "منشور"}
              </span>
              <small>{c.cat}</small>
            </div>
            <h3>{c.title}</h3>
            <p>
              {c.session?.start
                ? c.session.date +
                  " • " +
                  reserved(c.id) +
                  " من " +
                  c.session.cap +
                  " مقاعد محجوزة"
                : c.status}
            </p>
            <div className="row wraprow">
              <button className="soft" onClick={() => start(c)}>
                <Pencil />
                تعديل
              </button>
              <button
                className="plain"
                onClick={() => {
                  toggleCourse(c.id);
                  set((hidden ? "تم نشر " : "تم إخفاء ") + c.title);
                }}
              >
                {hidden ? <Eye /> : <EyeOff />}
                {hidden ? "نشر" : "إخفاء"}
              </button>
              {!hidden && <a href={"#/programs/" + c.id}>معاينة</a>}
            </div>
          </article>
        );
      })}
    </>
  );
}
export function Posts() {
  const [active, edit] = useState<Post>(),
    [message, set] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!active) return;
    const data = new FormData(e.currentTarget),
      get = (k: string) => field(data, k);
    const title = get("title"),
      body = get("body");
    if (!title || !body) return set("أدخل العنوان والنص.");
    savePost({
      ...active,
      id: active.id || code(),
      category: get("category"),
      date: get("date") ? date(get("date")) : active.date,
      title,
      body,
      source: "demo",
      published: !!get("published"),
    });
    set("تم حفظ المحتوى.");
    edit(undefined);
  }
  if (active)
    return (
      <form className="panel editor" onSubmit={submit}>
        <label>
          نوع المحتوى
          <select name="category" defaultValue={active.category}>
            <option>خبر</option>
            <option>إعلان</option>
          </select>
        </label>
        <label>
          العنوان
          <input
            name="title"
            required
            maxLength={120}
            defaultValue={active.title}
          />
        </label>
        <label>
          النص
          <textarea
            name="body"
            required
            rows={7}
            maxLength={4500}
            defaultValue={active.body}
          />
        </label>
        <label>
          تاريخ النشر
          <input
            type="date"
            name="date"
            min="2000-01-01"
            max="2099-12-31"
            required={!active.id}
            defaultValue={
              active.id ? "" : new Date().toISOString().slice(0, 10)
            }
          />
        </label>
        {active.id && (
          <small>
            اترك التاريخ فارغًا للاحتفاظ بالتاريخ الحالي • {active.date}
          </small>
        )}
        <label className="check">
          <input
            type="checkbox"
            name="published"
            defaultChecked={active.published}
          />
          نشر في الموقع
        </label>
        {message && (
          <p className="error" role="alert">
            {message}
          </p>
        )}
        <Controls
          cancel={() => {
            edit(undefined);
            set("");
          }}
        />
      </form>
    );
  return (
    <>
      <div className="between toolbar">
        <p>الأخبار والإعلانات • {office.posts.length}</p>
        <button
          onClick={() => {
            edit({
              id: "",
              title: "",
              category: "خبر",
              body: "",
              date: "",
              source: "demo",
              published: false,
            });
            set("");
          }}
        >
          <Plus />
          محتوى جديد
        </button>
      </div>
      <p role="status">{message}</p>
      {office.posts.map((p) => (
        <article key={p.id} className="panel management">
          <div className="between">
            <span className={p.published ? "tag" : "tag pending"}>
              {p.published ? "منشور" : "مسودة"}
            </span>
            <small>
              {p.category} • {p.date}
            </small>
          </div>
          <h3>{p.title}</h3>
          <div className="row wraprow">
            <button
              className="soft"
              onClick={() => {
                edit(p);
                set("");
                window.scrollTo(0, 0);
              }}
            >
              <Pencil />
              تعديل
            </button>
            <button
              className="plain"
              onClick={() => {
                savePost({ ...p, published: !p.published });
                set((p.published ? "تم إخفاء " : "تم نشر ") + p.title);
              }}
            >
              {p.published ? "إخفاء" : "نشر"}
            </button>
            {p.published && <a href={"#/news/" + p.id}>معاينة</a>}
          </div>
        </article>
      ))}
    </>
  );
}
