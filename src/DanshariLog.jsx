import { useState, useEffect, useMemo } from "react";

// ---- 定数 ----
const REASONS = [
  "衝動買い",
  "使わなかった",
  "飽きた",
  "サイズ・好みが合わない",
  "壊れた",
  "代替品があった",
  "十分使い切った",
];

const REASON_ADVICE = {
  "衝動買い": "買う前に一晩置く。カートに入れて24時間ルールを。",
  "使わなかった": "「いつか使う」は使わない。具体的な使用日を想像してから買う。",
  "飽きた": "流行より定番を。3年後も好きかを自問する。",
  "サイズ・好みが合わない": "試着・実物確認を省略しない。返品条件も先に確認。",
  "壊れた": "安物買いの銭失いに注意。耐久性のレビューを読む。",
  "代替品があった": "買う前に「家にある似たモノ」を思い出す習慣を。",
  "十分使い切った": "これは良い買い物。同じ基準で次も選ぶ。",
};

const STORAGE_KEY = "danshari-entries-v1";
const yen = (n) => "¥" + Math.round(n).toLocaleString("ja-JP");

// ---- スタイルトークン ----
const C = {
  bg: "#F2F1EC",
  panel: "#FBFAF7",
  ink: "#26241F",
  sub: "#87826F",
  line: "#DEDBD0",
  indigo: "#2E4A62",
  loss: "#A8402A",
  good: "#4A6B4F",
};

export default function DanshariLog() {
  const [entries, setEntries] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState("dashboard"); // dashboard | add | log
  const [saveError, setSaveError] = useState(false);

  // フォーム状態
  const emptyForm = { name: "", price: "", wari: 5, reason: REASONS[0], note: "" };
  const [form, setForm] = useState(emptyForm);

  // ---- 読み込み ----
  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get(STORAGE_KEY);
        if (res && res.value) setEntries(JSON.parse(res.value));
      } catch (e) {
        // キー未作成(初回)は正常
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  // ---- 保存 ----
  const persist = async (next) => {
    setEntries(next);
    try {
      await window.storage.set(STORAGE_KEY, JSON.stringify(next));
      setSaveError(false);
    } catch (e) {
      setSaveError(true);
    }
  };

  const addEntry = () => {
    const price = Number(form.price);
    if (!form.name.trim() || !price || price <= 0) return;
    const entry = {
      id: Date.now().toString(36),
      name: form.name.trim(),
      price,
      wari: Number(form.wari), // 0〜10割
      reason: form.reason,
      note: form.note.trim(),
      date: new Date().toISOString().slice(0, 10),
    };
    persist([entry, ...entries]);
    setForm(emptyForm);
    setTab("dashboard");
  };

  const removeEntry = (id) => persist(entries.filter((e) => e.id !== id));

  // ---- 集計 ----
  const stats = useMemo(() => {
    const count = entries.length;
    const totalPrice = entries.reduce((s, e) => s + e.price, 0);
    const totalLoss = entries.reduce((s, e) => s + e.price * (10 - e.wari) / 10, 0);
    const avgWari = count ? entries.reduce((s, e) => s + e.wari, 0) / count : 0;
    const byReason = {};
    for (const e of entries) {
      if (!byReason[e.reason]) byReason[e.reason] = { count: 0, loss: 0 };
      byReason[e.reason].count += 1;
      byReason[e.reason].loss += e.price * (10 - e.wari) / 10;
    }
    const sorted = Object.entries(byReason).sort((a, b) => b[1].loss - a[1].loss);
    const worst = sorted.find(([r]) => r !== "十分使い切った") || sorted[0] || null;
    return { count, totalPrice, totalLoss, avgWari, sorted, worst };
  }, [entries]);

  const lossOf = (e) => e.price * (10 - e.wari) / 10;

  // ---- 共通スタイル ----
  const S = {
    app: {
      minHeight: "100vh",
      background: C.bg,
      color: C.ink,
      fontFamily: "'Zen Kaku Gothic New','Hiragino Kaku Gothic ProN',sans-serif",
      display: "flex",
      justifyContent: "center",
    },
    frame: { width: "100%", maxWidth: 560, padding: "0 20px 96px" },
    label: {
      fontSize: 11, letterSpacing: "0.18em", color: C.sub, textTransform: "uppercase",
    },
    input: {
      width: "100%", boxSizing: "border-box", padding: "12px 14px",
      border: `1px solid ${C.line}`, borderRadius: 6, background: C.panel,
      fontSize: 15, color: C.ink, outline: "none", fontFamily: "inherit",
    },
    card: {
      background: C.panel, border: `1px solid ${C.line}`, borderRadius: 10,
      padding: 18,
    },
  };

  const mincho = { fontFamily: "'Shippori Mincho','Hiragino Mincho ProN',serif" };

  return (
    <div style={S.app}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500;700&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap');
        button { font-family: inherit; cursor: pointer; }
        input:focus, textarea:focus, select:focus { border-color: ${C.indigo} !important; }
        @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
      `}</style>

      <div style={S.frame}>
        {/* ヘッダー:縦書きの背表紙 */}
        <header style={{ display: "flex", alignItems: "stretch", gap: 16, padding: "28px 0 20px", borderBottom: `1px solid ${C.line}` }}>
          <div style={{
            ...mincho, writingMode: "vertical-rl", fontSize: 22, fontWeight: 700,
            letterSpacing: "0.3em", borderLeft: `3px solid ${C.indigo}`, paddingLeft: 10,
            color: C.indigo, minHeight: 96,
          }}>
            断捨離帖
          </div>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
            <p style={{ margin: 0, fontSize: 13, color: C.sub, lineHeight: 1.9 }}>
              手放したモノと、失ったお金の記録。<br />
              次の買い物への戒めとして。
            </p>
          </div>
        </header>

        {/* タブ */}
        <nav style={{ display: "flex", gap: 4, margin: "16px 0 24px" }}>
          {[
            ["dashboard", "戒め"],
            ["add", "登録する"],
            ["log", `記録 (${stats.count})`],
          ].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} style={{
              flex: 1, padding: "10px 0", fontSize: 13, fontWeight: tab === key ? 700 : 500,
              border: "none", borderBottom: `2px solid ${tab === key ? C.indigo : "transparent"}`,
              background: "transparent", color: tab === key ? C.ink : C.sub,
              transition: "color .15s",
            }}>
              {label}
            </button>
          ))}
        </nav>

        {saveError && (
          <div style={{ ...S.card, borderColor: C.loss, color: C.loss, fontSize: 13, marginBottom: 16 }}>
            保存に失敗しました。通信状態を確認して、もう一度操作してください。
          </div>
        )}

        {!loaded ? (
          <p style={{ color: C.sub, fontSize: 14 }}>読み込み中…</p>
        ) : tab === "dashboard" ? (
          <Dashboard stats={stats} entries={entries} S={S} mincho={mincho} onStart={() => setTab("add")} />
        ) : tab === "add" ? (
          <AddForm form={form} setForm={setForm} onSubmit={addEntry} S={S} mincho={mincho} />
        ) : (
          <LogList entries={entries} lossOf={lossOf} onRemove={removeEntry} S={S} mincho={mincho} onStart={() => setTab("add")} />
        )}
      </div>
    </div>
  );
}

// ---- ダッシュボード ----
function Dashboard({ stats, entries, S, mincho, onStart }) {
  if (!entries.length) {
    return (
      <div style={{ ...S.card, textAlign: "center", padding: "48px 24px" }}>
        <p style={{ ...mincho, fontSize: 18, margin: "0 0 8px" }}>まだ記録がありません</p>
        <p style={{ fontSize: 13, color: C.sub, margin: "0 0 20px" }}>
          最初に手放したモノを登録すると、ここに戒めが刻まれます。
        </p>
        <button onClick={onStart} style={btnPrimary()}>登録する</button>
      </div>
    );
  }

  const worst = stats.worst;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* 累計損失:主役 */}
      <section style={{ ...S.card, padding: "26px 22px" }}>
        <div style={S.label}>取り返せなかったお金(累計)</div>
        <div style={{ ...mincho, fontSize: 44, fontWeight: 700, color: C.loss, lineHeight: 1.3, margin: "6px 0 2px" }}>
          {yen(stats.totalLoss)}
        </div>
        <div style={{ fontSize: 13, color: C.sub }}>
          買値の合計 {yen(stats.totalPrice)} / {stats.count}点 / 平均回収 {stats.avgWari.toFixed(1)}割
        </div>
      </section>

      {/* 戒めの言葉 */}
      {worst && (
        <section style={{ ...S.card, borderLeft: `3px solid ${C.indigo}` }}>
          <div style={S.label}>今日の戒め</div>
          <p style={{ ...mincho, fontSize: 17, lineHeight: 1.9, margin: "8px 0 6px" }}>
            あなたの損失の最大要因は「{worst[0]}」。
            <span style={{ color: C.loss }}>{yen(worst[1].loss)}</span> がここに消えました。
          </p>
          <p style={{ fontSize: 13, color: C.sub, margin: 0, lineHeight: 1.8 }}>
            {REASON_ADVICE[worst[0]]}
          </p>
        </section>
      )}

      {/* 理由別の内訳バー */}
      <section style={S.card}>
        <div style={{ ...S.label, marginBottom: 14 }}>手放した理由と損失額</div>
        {stats.sorted.map(([reason, v]) => {
          const w = stats.totalLoss > 0 ? (v.loss / stats.totalLoss) * 100 : 0;
          const isGood = reason === "十分使い切った";
          return (
            <div key={reason} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                <span>{reason} <span style={{ color: C.sub }}>×{v.count}</span></span>
                <span style={{ color: isGood ? C.good : C.loss, fontWeight: 500 }}>{yen(v.loss)}</span>
              </div>
              <div style={{ height: 6, background: C.bg, borderRadius: 3, overflow: "hidden" }}>
                <div style={{ width: `${Math.max(w, 2)}%`, height: "100%", background: isGood ? C.good : C.indigo, borderRadius: 3, transition: "width .3s" }} />
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}

// ---- 登録フォーム ----
function AddForm({ form, setForm, onSubmit, S, mincho }) {
  const price = Number(form.price) || 0;
  const loss = price * (10 - form.wari) / 10;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div>
        <div style={{ ...S.label, marginBottom: 6 }}>手放したモノ</div>
        <input style={S.input} placeholder="例:ルームランナー" value={form.name} onChange={set("name")} />
      </div>

      <div>
        <div style={{ ...S.label, marginBottom: 6 }}>買ったときの値段(円)</div>
        <input style={S.input} type="number" inputMode="numeric" min="1" placeholder="例:39800" value={form.price} onChange={set("price")} />
      </div>

      <div>
        <div style={{ ...S.label, marginBottom: 6 }}>買値の何割、元をとった?</div>
        <input type="range" min="0" max="10" step="1" value={form.wari}
          onChange={(e) => setForm({ ...form, wari: Number(e.target.value) })}
          style={{ width: "100%", accentColor: C.indigo }} />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginTop: 4 }}>
          <span style={{ ...mincho, fontSize: 16, fontWeight: 700 }}>{form.wari}割</span>
          {price > 0 && (
            <span style={{ color: loss > 0 ? C.loss : C.good }}>
              {loss > 0 ? `損失 ${yen(loss)}` : "元は十分とった"}
            </span>
          )}
        </div>
      </div>

      <div>
        <div style={{ ...S.label, marginBottom: 8 }}>なぜ手放せた?</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {REASONS.map((r) => (
            <button key={r} onClick={() => setForm({ ...form, reason: r })} style={{
              padding: "8px 13px", borderRadius: 999, fontSize: 13,
              border: `1px solid ${form.reason === r ? C.indigo : C.line}`,
              background: form.reason === r ? C.indigo : C.panel,
              color: form.reason === r ? "#fff" : C.ink,
              transition: "all .15s",
            }}>
              {r}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div style={{ ...S.label, marginBottom: 6 }}>自分への戒め(任意)</div>
        <textarea style={{ ...S.input, minHeight: 80, resize: "vertical" }}
          placeholder="例:「痩せたい気持ち」を買っただけだった。設備より習慣。"
          value={form.note} onChange={set("note")} />
      </div>

      <button onClick={onSubmit} disabled={!form.name.trim() || price <= 0}
        style={{ ...btnPrimary(), opacity: !form.name.trim() || price <= 0 ? 0.4 : 1 }}>
        この記録を刻む
      </button>
    </div>
  );
}

// ---- ログ一覧 ----
function LogList({ entries, lossOf, onRemove, S, mincho, onStart }) {
  if (!entries.length) {
    return (
      <div style={{ ...S.card, textAlign: "center", padding: "40px 24px" }}>
        <p style={{ fontSize: 14, color: C.sub, margin: "0 0 16px" }}>記録はまだありません。</p>
        <button onClick={onStart} style={btnPrimary()}>登録する</button>
      </div>
    );
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {entries.map((e) => {
        const loss = lossOf(e);
        return (
          <div key={e.id} style={S.card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
              <span style={{ ...mincho, fontSize: 16, fontWeight: 700 }}>{e.name}</span>
              <span style={{ fontSize: 12, color: C.sub, whiteSpace: "nowrap" }}>{e.date}</span>
            </div>
            <div style={{ fontSize: 13, color: C.sub, margin: "6px 0" }}>
              買値 {yen(e.price)} ・ 回収 {e.wari}割 ・ 理由:{e.reason}
            </div>
            <div style={{ fontSize: 14, fontWeight: 500, color: loss > 0 ? C.loss : C.good }}>
              {loss > 0 ? `損失 ${yen(loss)}` : "損失なし(使い切り)"}
            </div>
            {e.note && (
              <p style={{ ...mincho, fontSize: 13.5, lineHeight: 1.8, margin: "10px 0 0", paddingLeft: 10, borderLeft: `2px solid ${C.line}`, color: C.ink }}>
                {e.note}
              </p>
            )}
            <button onClick={() => onRemove(e.id)} style={{
              marginTop: 10, padding: "4px 10px", fontSize: 12, color: C.sub,
              background: "transparent", border: `1px solid ${C.line}`, borderRadius: 6,
            }}>
              削除
            </button>
          </div>
        );
      })}
    </div>
  );
}

function btnPrimary() {
  return {
    padding: "13px 24px", fontSize: 15, fontWeight: 700, color: "#fff",
    background: C.indigo, border: "none", borderRadius: 8, width: "100%",
  };
}
