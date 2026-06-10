import { useEffect, useState } from "react";

// 菜單是 runtime 資料：fetch public/menus/*.json
// 每週由排程任務重新產生 JSON 並 push，app 本身不用改 code。
const MENU_URL = `${import.meta.env.BASE_URL}menus/weekday-breakfast.json`;

function MealCard({ meal }) {
  return (
    <div className="card">
      <h2>{meal.name}</h2>
      <p className="combo">
        澱粉：{meal.starch}　×　蛋白質：{meal.protein}
      </p>
      <div className="badges">
        {meal.appliances.map((a) => (
          <span className="badge" key={a}>早上用：{a}</span>
        ))}
      </div>
      <div className="section night">
        <h3>🌙 前一天晚上（真正的烹調都在這裡）</h3>
        <ol>
          {meal.nightBefore.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
      </div>
      <div className="section morning">
        <h3>☀️ 明天早上只要做</h3>
        <ol>
          {meal.morning.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
      </div>
      {meal.kidTip && <p className="kid-tip">給小孩的小提醒：{meal.kidTip}</p>}
    </div>
  );
}

function DayView({ day }) {
  const [pick, setPick] = useState(0);
  useEffect(() => setPick(0), [day]);
  return (
    <>
      <div className="options">
        {day.options.map((o, i) => (
          <button
            key={i}
            className={pick === i ? "active" : ""}
            onClick={() => setPick(i)}
          >
            <span className="opt-label">選擇 {i === 0 ? "A" : "B"}</span>
            <span className="opt-name">{o.name}</span>
          </button>
        ))}
      </div>
      <MealCard meal={day.options[pick]} />
    </>
  );
}

function ShoppingView({ shopping }) {
  return (
    <div className="card">
      <h2>{shopping.title}</h2>
      <div className="section">
        <h3>🛒 採買</h3>
        <ul>
          {shopping.buy.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      </div>
      <div className="section night">
        <h3>🧊 解凍排程（提前兩晚移冷藏）</h3>
        <table>
          <thead>
            <tr>
              <th>時間</th>
              <th>移冷藏</th>
              <th>用途</th>
            </tr>
          </thead>
          <tbody>
            {shopping.thaw.map((r, i) => (
              <tr key={i}>
                <td>{r.when}</td>
                <td>{r.items}</td>
                <td>{r.forMeal}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="notes">
        {shopping.notes.map((n, i) => (
          <li key={i}>{n}</li>
        ))}
      </ul>
    </div>
  );
}

// 預設選到「今天」：週一(1)~週五(5) 對到 0~4，其他日子顯示週一
function todayIndex(count) {
  const d = new Date().getDay();
  return d >= 1 && d <= count ? d - 1 : 0;
}

export default function App() {
  const [menu, setMenu] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState(0);
  const SHOPPING = -1;

  useEffect(() => {
    fetch(MENU_URL)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setMenu(data);
        setTab(todayIndex(data.days.length));
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error)
    return (
      <div className="container">
        <p>菜單載入失敗：{error}</p>
      </div>
    );
  if (!menu)
    return (
      <div className="container">
        <p>載入中…</p>
      </div>
    );

  return (
    <div className="container">
      <header>
        <h1>
          {menu.title}（{menu.subtitle}）
        </h1>
        <p className="meta">
          {menu.audience}｜{menu.combo}
        </p>
        <p className="meta">
          器具：{menu.appliances}｜原則：前晚煮好，早上只加熱
          {menu.weekOf && `｜本週菜單：${menu.weekOf} 起`}
        </p>
      </header>

      <nav className="tabs">
        {menu.days.map((d, i) => (
          <button
            key={d.day}
            className={tab === i ? "active" : ""}
            onClick={() => setTab(i)}
          >
            {d.day}
          </button>
        ))}
        <button
          className={tab === SHOPPING ? "active" : ""}
          onClick={() => setTab(SHOPPING)}
        >
          採買&解凍
        </button>
      </nav>

      {tab === SHOPPING ? (
        <ShoppingView shopping={menu.shopping} />
      ) : (
        <DayView day={menu.days[tab]} />
      )}
    </div>
  );
}
