/* 🎒 Student sign-in by tapping: (school →) grade → class → number → PIN (audit C1).
   No email address is asked for and none is stored. See lib/studentId.ts for why.
   The teacher signs in on the 🔑 Teacher page ("I am the teacher" below goes there).

   11 Nov 2026:
   • School first, when data/schools.ts lists more than one school. The device remembers it.
   • Making an account is a button you can SEE ("First time here?"), not something that only appeared
     after typing a wrong PIN. A new PIN is typed twice, so a slip of the finger cannot lock a child out.
   • The PIN pad works with a keyboard too: number keys, Backspace and Enter.
   • A forgotten PIN: the teacher gives a new one from 📈 Statistics → the student → Teacher controls. */
import { useEffect, useState } from "react";
import { sfx } from "../lib/sfx";
import { SCHOOLS } from "../data/schools";
import {
  ID_CLASSES,
  ID_GRADES,
  ID_SEATS,
  PIN_LENGTH,
  className,
  defaultNickname,
  gradeName,
  isPin,
  schoolOf,
  seatLabel,
  studentEmail,
  studentPassword,
  type Seat,
} from "../lib/studentId";
import "./account.css";

type Step = "school" | "grade" | "class" | "seat" | "pin" | "new1" | "new2";
type Part = { school?: string | undefined; grade?: number | undefined; klass?: number | undefined; seat?: number | undefined };

const MANY_SCHOOLS = SCHOOLS.length > 1;
const SCHOOL_KEY = "ua.school";
function savedSchool(): string | null {
  try {
    const v = localStorage.getItem(SCHOOL_KEY);
    return v !== null && schoolOf(v) ? v : null;
  } catch {
    return null;
  }
}
function saveSchool(id: string) {
  try {
    localStorage.setItem(SCHOOL_KEY, id);
  } catch {
    /* private mode: they just tap the school again next time */
  }
}

/** 4 dots and a number pad. Same shape as the classroom lock keypad. Keyboard: 0–9, Backspace, Enter. */
function PinPad({
  value,
  onChange,
  onOk,
  busy,
}: {
  value: string;
  onChange: (v: string) => void;
  onOk: () => void;
  busy: boolean;
}) {
  const press = (k: string) => {
    if (busy) return;
    sfx.tick();
    if (k === "⌫") onChange(value.slice(0, -1));
    else if (k === "OK") onOk();
    else if (value.length < PIN_LENGTH) onChange(value + k);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") press("⌫");
      else if (e.key === "Enter") press("OK");
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  return (
    <div className="u-keypad ac-keypad">
      <div
        className="u-dots"
        aria-label={value.length + " of " + PIN_LENGTH + " numbers entered"}
      >
        {Array.from({ length: PIN_LENGTH }, (_, i) => (
          <span key={i} className={i < value.length ? "on" : ""} />
        ))}
      </div>
      <div className="u-keys">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "OK"].map(
          (k) => (
            <button
              key={k}
              type="button"
              className={"u-k" + (k === "OK" ? " ok" : "")}
              disabled={busy}
              onClick={() => press(k)}
              aria-label={k === "⌫" ? "Delete" : k}
            >
              {k}
            </button>
          ),
        )}
      </div>
    </div>
  );
}

function Grid({
  label,
  ja,
  items,
  render,
  onPick,
}: {
  label: string;
  ja: string;
  items: readonly number[];
  render: (n: number) => string;
  onPick: (n: number) => void;
}) {
  return (
    <>
      <h2 className="ac-step">
        {label} <span lang="ja">{ja}</span>
      </h2>
      <div className={"ac-grid" + (items.length > 12 ? " many" : "")}>
        {items.map((n) => (
          <button
            key={n}
            type="button"
            className="ac-pick"
            onClick={() => {
              sfx.tick();
              onPick(n);
            }}
          >
            {render(n)}
          </button>
        ))}
      </div>
    </>
  );
}

export function StudentSignIn({
  client,
  onDone,
  onTeacher,
}: {
  client: any;
  onDone: () => void;
  onTeacher: () => void;
}) {
  const remembered = MANY_SCHOOLS ? savedSchool() : "";
  const [step, setStep] = useState<Step>(
    MANY_SCHOOLS && remembered === null ? "school" : "grade",
  );
  const [part, setPart] = useState<Part>({ school: remembered ?? undefined });
  const [pin, setPin] = useState("");
  const [pin1, setPin1] = useState(""); /* the new PIN, typed the first time */
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState(0); /* wrong PINs in a row: after one, show the help */

  const seat = { ...part, school: part.school || undefined } as Seat;
  const clear = () => {
    setMsg("");
    setPin("");
    setPin1("");
    setWrong(0);
  };
  const back = () => {
    clear();
    if (step === "new2") setStep("new1");
    else if (step === "new1" || step === "pin") {
      setStep("seat");
      setPart({ school: part.school, grade: part.grade, klass: part.klass });
    } else if (step === "seat") {
      setStep("class");
      setPart({ school: part.school, grade: part.grade });
    } else if (step === "class") {
      setStep("grade");
      setPart({ school: part.school });
    } else if (step === "grade" && MANY_SCHOOLS) {
      setStep("school");
      setPart({});
    }
  };

  /** saves the student's row the first time they sign in. `seat` is a newer column: if the school's
      database has not had the migration yet, the row is still saved without it. */
  const saveProfile = async (userId: string) => {
    const row = {
      user_id: userId,
      nickname: defaultNickname(seat),
      class_name: className(seat),
      grade: seat.grade,
    };
    const withSeat = await client
      .from("students")
      .upsert({ ...row, seat: seat.seat });
    if (withSeat.error) await client.from("students").upsert(row);
  };

  const tryPin = async () => {
    if (!isPin(pin)) {
      setMsg(
        `Type all ${PIN_LENGTH} numbers. ${PIN_LENGTH}つ ぜんぶ いれてね。`,
      );
      return;
    }
    setBusy(true);
    setMsg("");
    const { error } = await client.auth.signInWithPassword({
      email: studentEmail(seat),
      password: studentPassword(seat, pin),
    });
    setBusy(false);
    if (!error) {
      sfx.good();
      onDone();
      return;
    }
    sfx.bad();
    setPin("");
    setWrong((w) => w + 1);
    setMsg(
      /fetch|network|timed out/i.test(error.message)
        ? "No connection. Check the Wi-Fi and try again. インターネットに つながっていません。"
        : "That PIN is not right. Try again. ばんごうが ちがいます。もういちど。",
    );
  };

  const startNew = () => {
    clear();
    setStep("new1");
  };
  const newFirst = () => {
    if (!isPin(pin1)) {
      setMsg(`Type all ${PIN_LENGTH} numbers. ${PIN_LENGTH}つ ぜんぶ いれてね。`);
      return;
    }
    setMsg("");
    setPin("");
    setStep("new2");
  };
  const makeAccount = async () => {
    if (pin !== pin1) {
      sfx.bad();
      setPin("");
      setPin1("");
      setStep("new1");
      setMsg(
        "The two PINs were different. Let’s start again. 2回の ばんごうが ちがいました。もういちど。",
      );
      return;
    }
    setBusy(true);
    setMsg("");
    const { data, error } = await client.auth.signUp({
      email: studentEmail(seat),
      password: studentPassword(seat, pin),
    });
    if (error) {
      setBusy(false);
      setPin("");
      setPin1("");
      if (/already registered|already exists/i.test(error.message)) {
        setStep("pin");
        setMsg(
          "This number already has a PIN. Type your PIN. If you forgot it, ask your teacher for a new one. この ばんごうは もう つかわれています。わすれたら 先生に きいてね。",
        );
      } else {
        setStep("new1");
        setMsg(
          "Could not make the account. Ask your teacher. アカウントを つくれませんでした。先生に きいてね。 (" +
            error.message +
            ")",
        );
      }
      return;
    }
    if (!data.session) {
      setBusy(false);
      setMsg(
        'The account was made but could not sign in. Teacher: turn OFF "Confirm email" in the cloud settings.',
      );
      return;
    }
    await saveProfile(data.session.user.id);
    setBusy(false);
    sfx.good();
    onDone();
  };

  const school = schoolOf(part.school);
  return (
    <section className="u-auth ac-signin">
      <h1>
        🎒 Sign in <span lang="ja">サインイン</span>
      </h1>
      <p className="u-lead">
        {MANY_SCHOOLS ? "Tap your school, grade, class and number. " : "Tap your grade, class and number. "}
        <span lang="ja">
          {MANY_SCHOOLS ? "学校・" : ""}学年・クラス・出席番号を タップしてね。
        </span>
      </p>

      {step !== "school" && (step !== "grade" || MANY_SCHOOLS) && (
        <p className="ac-sofar">
          <button type="button" className="u-chip" onClick={back}>
            ← Back <span lang="ja">もどる</span>
          </button>
          <span className="ac-chosen">
            {MANY_SCHOOLS && school ? `🏫 ${school.name}` : ""}
            {part.grade ? `${MANY_SCHOOLS ? " · " : ""}${gradeName(part.grade)}` : ""}
            {part.klass ? `-${part.klass}` : ""}
            {part.seat ? ` ${part.seat}番` : ""}
          </span>
        </p>
      )}

      {step === "school" && (
        <>
          <h2 className="ac-step">
            Your school <span lang="ja">学校</span>
          </h2>
          <div className="ac-grid ac-schools">
            {SCHOOLS.map((sc) => (
              <button
                key={sc.id || "first"}
                type="button"
                className="ac-pick ac-school"
                onClick={() => {
                  sfx.tick();
                  saveSchool(sc.id);
                  setPart({ school: sc.id });
                  setStep("grade");
                }}
              >
                🏫 {sc.name}
                {sc.ja && <small lang="ja">{sc.ja}</small>}
              </button>
            ))}
          </div>
          <p className="u-small">
            This tablet will remember your school. 次からは えらばなくて いいよ。
          </p>
        </>
      )}
      {step === "grade" && (
        <Grid
          label="Your grade"
          ja="学年"
          items={ID_GRADES}
          render={gradeName}
          onPick={(n) => {
            setPart((p) => ({ school: p.school, grade: n }));
            setStep("class");
          }}
        />
      )}
      {step === "class" && (
        <Grid
          label="Your class"
          ja="クラス"
          items={ID_CLASSES}
          render={(n) => `${n}組`}
          onPick={(n) => {
            setPart((p) => ({ ...p, klass: n }));
            setStep("seat");
          }}
        />
      )}
      {step === "seat" && (
        <Grid
          label="Your number"
          ja="出席番号"
          items={ID_SEATS}
          render={String}
          onPick={(n) => {
            setPart((p) => ({ ...p, seat: n }));
            setStep("pin");
          }}
        />
      )}

      {(step === "pin" || step === "new1" || step === "new2") && (
        <p className="ac-you">
          You are <b>{seatLabel(seat)}</b>. Not you? Press Back.{" "}
          <span lang="ja">ちがう人は「もどる」。</span>
        </p>
      )}

      {step === "pin" && (
        <>
          <h2 className="ac-step">
            🔒 Your secret PIN{" "}
            <span lang="ja">ひみつの ばんごう（{PIN_LENGTH}けた）</span>
          </h2>
          <PinPad
            value={pin}
            onChange={(v) => {
              setPin(v);
              setMsg("");
            }}
            onOk={tryPin}
            busy={busy}
          />
          <div className="ac-newbox">
            <p>
              <b>First time here?</b> You do not have a PIN yet. Make one!{" "}
              <span lang="ja">はじめての人は、ここで ばんごうを つくろう。</span>
            </p>
            <button type="button" className="u-btn ac-newbtn" disabled={busy} onClick={startNew}>
              🆕 First time — make my PIN <span lang="ja">はじめて</span>
            </button>
          </div>
          {wrong > 0 && (
            <p className="u-small ac-help">
              🙋 Forgot your PIN? Ask your teacher. They can give you a new one, and your stars stay.{" "}
              <span lang="ja">
                わすれたら 先生に 言ってね。あたらしい ばんごうを もらえます。スターは きえません。
              </span>
            </p>
          )}
        </>
      )}

      {step === "new1" && (
        <>
          <h2 className="ac-step">
            🆕 Choose your PIN{" "}
            <span lang="ja">じぶんで ばんごうを きめよう（{PIN_LENGTH}けた）</span>
          </h2>
          <ul className="ac-rules">
            <li>
              {PIN_LENGTH} numbers that <b>you</b> choose. Not your birthday, not 1234.{" "}
              <span lang="ja">たんじょう日や 1234 は ダメ。</span>
            </li>
            <li>
              It is a <b>secret</b>: do not tell your friends.{" "}
              <span lang="ja">ともだちにも ひみつ。</span>
            </li>
            <li>
              You need it every time you sign in. Remember it!{" "}
              <span lang="ja">まいかい つかうので、おぼえてね。</span>
            </li>
          </ul>
          <PinPad
            value={pin1}
            onChange={(v) => {
              setPin1(v);
              setMsg("");
            }}
            onOk={newFirst}
            busy={busy}
          />
        </>
      )}

      {step === "new2" && (
        <>
          <h2 className="ac-step">
            🔁 Type it again{" "}
            <span lang="ja">もういちど 同じ ばんごうを いれてね</span>
          </h2>
          <PinPad
            value={pin}
            onChange={(v) => {
              setPin(v);
              setMsg("");
            }}
            onOk={makeAccount}
            busy={busy}
          />
        </>
      )}

      {msg && (
        <p className="u-msg" role="alert">
          {msg}
        </p>
      )}

      <p className="u-small ac-privacy">
        What is saved: your {MANY_SCHOOLS ? "school, " : ""}grade, class, number, nickname and your scores — so
        your teacher can help you. No name, no email, no address.
        <span lang="ja">
          {" "}
          ほぞんするもの：{MANY_SCHOOLS ? "学校・" : ""}学年・クラス・出席番号・ニックネーム・てんすう。名前や
          メールアドレスは ほぞんしません。
        </span>
      </p>
      <p className="u-small">
        On a shared tablet, always press 🚪 Sign out when you finish.{" "}
        <span lang="ja">
          タブレットを つかいおわったら かならず サインアウトしてね。
        </span>
      </p>
      <p className="u-small">
        {MANY_SCHOOLS && step === "grade" && (
          <button type="button" className="u-chip" onClick={() => { setPart({}); setStep("school"); }}>
            🏫 Change school <span lang="ja">学校を かえる</span>
          </button>
        )}{" "}
        <button type="button" className="u-chip" onClick={onTeacher}>
          🔑 I am the teacher <span lang="ja">先生</span>
        </button>
      </p>
    </section>
  );
}
