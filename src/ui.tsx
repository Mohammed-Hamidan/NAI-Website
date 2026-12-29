import { ArrowLeft, MapPin, CalendarDays, Users, Info } from "lucide-react";
import { courseBy, remaining, states, type Entry } from "./store";
export function StatusBadge({ value }: { value: number }) {
  return (
    <span className="tag status" data-status={value}>
      {states[value]}
    </span>
  );
}
export const arrow = <ArrowLeft size={19} />;
export function Notice() {
  return (
    <div className="notice">
      <Info size={19} />
      محاكاة ببيانات وهمية فقط. تُحفظ الطلبات محليًا في علامة التبويب هذه حتى
      إغلاقها.
    </div>
  );
}
export function Summary({ r }: { r: Entry }) {
  const c = courseBy(r.course);
  return (
    <aside className="panel summary">
      <h3>ملخّص الطلب</h3>
      <strong>{c?.title || "تسجيل ملف فقط"}</strong>
      {c && (
        <>
          <p>
            <CalendarDays />
            {c.session.date} • تجريبي
          </p>
          <bdi dir="ltr">
            {c.session.from} – {c.session.to}
          </bdi>
          <p>
            <MapPin />
            الفرناج، طرابلس
          </p>
          <p>
            <Users />
            عدد {r.kind === "org" ? "المرشحين" : "المشاركين"} •{" "}
            {r.kind === "org" ? r.people.length : 1}
          </p>
          {!r.id && <small>المقاعد المتاحة للتجربة • {remaining(c.id)}</small>}
        </>
      )}
    </aside>
  );
}
export function Details({ r }: { r: Entry }) {
  return (
    <>
      <h3>{r.kind === "org" ? "بيانات الجهة" : "الملف الشخصي"}</h3>
      {Object.values(r.profile).map((v, i) => (
        <div className="line" key={i}>
          <bdi>{v}</bdi>
        </div>
      ))}
      {r.people.length > 0 && (
        <>
          <h3>الموظفون المرشحون</h3>
          {r.people.map((n, i) => (
            <div key={n} className="line">
              {i + 1} • {n}
            </div>
          ))}
        </>
      )}
    </>
  );
}
