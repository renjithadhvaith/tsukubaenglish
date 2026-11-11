/* 🎒 Student sign-in by tapping: grade → class → number → PIN (audit C1).
   No email address is asked for and none is stored. See lib/studentId.ts for why.
   Teachers and anyone with an older account still sign in with email: see "I am the teacher" below. */
import { useState } from "react";
import { sfx } from "../lib/sfx";
import {
  ID_CLASSES,
  ID_GRADES,
  ID_SEATS,
  PIN_LENGTH,
  className,
  defaultNickname,
  gradeName,
  isPin,
  seatLabel,
  studentEmail,
  studentPassword,
  type Seat,
} from "../lib/studentId";
import "./account.css";

type Step = "grade" | "class" | "seat" | "pin";
type Part = { grade?: number; klass?: number; seat?: number };

/** 4 dots and a number pad. Deliberately plain: the same shape as the classroom lock keypad. */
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
    sfx.tick();
    if (k === "⌫") onChange(value.slice(0, -1));
    else if (k === "OK") onOk();
    else if (value.length < PIN_LENGTH) onChange(value + k);
  };
  return (
    <div className="u-keypad">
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
  const [step, setStep] = useState<Step>("grade");
  const [part, setPart] = useState<Part>({});
  const [pin, setPin] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [first, setFirst] =
    useState(false); /* the PIN did not work: offer "this is my first time" */

  const seat = part as Seat;
  const back = () => {
    setMsg("");
    setFirst(false);
    setPin("");
    if (step === "pin") {
      setStep("seat");
      setPart({ grade: part.grade, klass: part.klass });
    } else if (step === "seat") {
      setStep("class");
      setPart({ grade: part.grade });
    } else if (step === "class") {
      setStep("grade");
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
        `A PIN is ${PIN_LENGTH} numbers. ${PIN_LENGTH}けたの ばんごうを いれてね。`,
      );
      return;
    }
    setBusy(true);
    setMsg("");
    setFirst(false);
    const { error } = await client.auth.signInWithPassword({
      email: studentEmail(seat),
      password: studentPassword(seat, pin),
    });
    setBusy(false);
    if (!error) {
      onDone();
      return;
    }
    setFirst(true);
    setMsg("That PIN did not work. " + "ばんごうが ちがうみたい。");
  };

  const makeAccount = async () => {
    if (!isPin(pin)) {
      setMsg(
        `A PIN is ${PIN_LENGTH} numbers. ${PIN_LENGTH}けたの ばんごうを いれてね。`,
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
      setMsg(
        /already registered|already exists/i.test(error.message)
          ? "Someone already uses this number. If it is you, try your PIN again, or ask your teacher. この ばんごうは つかわれています。先生に きいてね。"
          : "Could not make the account. Ask your teacher. アカウントを つくれませんでした。先生に きいてね。 (" +
              error.message +
              ")",
      );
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
    onDone();
  };

  return (
    <section className="u-auth ac-signin">
      <h1>
        🎒 Sign in <span lang="ja">サインイン</span>
      </h1>
      <p className="u-lead">
        Tap your grade, class and number.{" "}
        <span lang="ja">学年・クラス・出席番号を タップしてね。</span>
      </p>

      {step !== "grade" && (
        <p className="ac-sofar">
          <button className="u-chip" onClick={back}>
            ← Back <span lang="ja">もどる</span>
          </button>
          <span className="ac-chosen">
            {gradeName(part.grade!)}
            {part.klass ? `-${part.klass}` : ""}
            {part.seat ? ` ${part.seat}番` : ""}
          </span>
        </p>
      )}

      {step === "grade" && (
        <Grid
          label="Your grade"
          ja="学年"
          items={ID_GRADES}
          render={gradeName}
          onPick={(n) => {
            setPart({ grade: n });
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

      {step === "pin" && (
        <>
          <h2 className="ac-step">
            Your PIN{" "}
            <span lang="ja">あなたの ばんごう（{PIN_LENGTH}けた）</span>
          </h2>
          <p className="ac-you">
            You are <b>{seatLabel(seat)}</b>. Not you? Press Back.{" "}
            <span lang="ja">ちがう人は「もどる」。</span>
          </p>
          <PinPad
            value={pin}
            onChange={(v) => {
              setPin(v);
              setMsg("");
            }}
            onOk={tryPin}
            busy={busy}
          />
          {first && (
            <div className="ac-first">
              <p className="u-msg">
                Is this your first time? Then this PIN becomes yours. Remember
                it!{" "}
                <span lang="ja">
                  はじめての人は、この ばんごうが あなたの ばんごうに
                  なります。わすれないでね。
                </span>
              </p>
              <button
                className="u-btn u-main"
                disabled={busy}
                onClick={makeAccount}
              >
                This is my first time <span lang="ja">はじめて です</span>
              </button>
            </div>
          )}
        </>
      )}

      {msg && (
        <p className="u-msg" role="alert">
          {msg}
        </p>
      )}

      <p className="u-small ac-privacy">
        What is saved: your grade, class, number, nickname and your scores — so
        your teacher can help you. No name, no email, no address.
        <span lang="ja">
          {" "}
          ほぞんするもの：学年・クラス・出席番号・ニックネーム・てんすう。名前や
          メールアドレスは ほぞんしません。
        </span>
      </p>
      <p className="u-small">
        On a shared tablet, always press Sign out when you finish.{" "}
        <span lang="ja">
          タブレットを つかいおわったら かならず サインアウトしてね。
        </span>
      </p>
      <p className="u-small">
        <button className="u-chip" onClick={onTeacher}>
          I am the teacher, or I have an older account
        </button>
      </p>
    </section>
  );
}
