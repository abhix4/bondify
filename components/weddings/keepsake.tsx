"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FlipHorizontal2, LoaderCircle, MapPin, X } from "lucide-react";
import { formatTime, type Invitation } from "@/lib/weddings/model";
import { isWatercolour } from "@/lib/weddings/collection";
import { copy } from "@/lib/weddings/translations";
import { SaveDate } from "./correspondence";
import css from "./keepsake.module.css";

const labels = {
  en: ["Invitation card", "Turn over", "Save image", "Try again", "Close"],
  hi: ["निमंत्रण पत्र", "पलटें", "चित्र सहेजें", "फिर कोशिश करें", "बंद करें"],
  mr: ["निमंत्रण पत्रिका", "उलटा", "चित्र जतन करा", "पुन्हा प्रयत्न करा", "बंद करा"],
  bn: ["আমন্ত্রণপত্র", "উল্টে দেখুন", "ছবি সংরক্ষণ করুন", "আবার চেষ্টা করুন", "বন্ধ করুন"],
  ta: ["அழைப்பிதழ்", "திருப்பிப் பார்க்க", "படத்தைச் சேமிக்க", "மீண்டும் முயலவும்", "மூடு"],
  te: [
    "ఆహ్వాన పత్రిక",
    "తిప్పి చూడండి",
    "చిత్రాన్ని సేవ్ చేయండి",
    "మళ్లీ ప్రయత్నించండి",
    "మూసివేయి",
  ],
  ml: ["ക്ഷണക്കത്ത്", "തിരിച്ചുനോക്കുക", "ചിത്രം സൂക്ഷിക്കുക", "വീണ്ടും ശ്രമിക്കുക", "അടയ്ക്കുക"],
  gu: ["આમંત્રણ પત્રિકા", "ફેરવો", "ચિત્ર સાચવો", "ફરી પ્રયાસ કરો", "બંધ કરો"],
  pa: ["ਸੱਦਾ ਪੱਤਰ", "ਪਲਟੋ", "ਤਸਵੀਰ ਸਾਂਭੋ", "ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ", "ਬੰਦ ਕਰੋ"],
  kn: ["ಆಹ್ವಾನ ಪತ್ರಿಕೆ", "ತಿರುಗಿಸಿ", "ಚಿತ್ರವನ್ನು ಸೇವ್ ಮಾಡಿ", "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ", "ಮುಚ್ಚಿ"],
  or: ["ନିମନ୍ତ୍ରଣ ପତ୍ର", "ଓଲଟାନ୍ତୁ", "ଚିତ୍ର ସଞ୍ଚୟ କରନ୍ତୁ", "ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ", "ବନ୍ଦ କରନ୍ତୁ"],
  as: ["নিমন্ত্ৰণ পত্ৰ", "উলটাওক", "ছবি সংৰক্ষণ কৰক", "পুনৰ চেষ্টা কৰক", "বন্ধ কৰক"],
  ur: ["دعوت نامہ", "پلٹیں", "تصویر محفوظ کریں", "دوبارہ کوشش کریں", "بند کریں"],
};

function Print({ data, close }: { data: Invitation; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [back, setBack] = useState(false);
  const [retry, setRetry] = useState(0);
  const [url, setUrl] = useState("");
  const [error, setError] = useState(false);
  const pointer = useRef<number | null>(null);
  const lang = data.language || "en";
  const [card, flip, save, again, dismiss] = labels[lang];
  const { first, second, ceremony } = data;
  const events = data.order.includes("events");
  const venue = events ? ceremony.venue.trim() : "";
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    const hidden = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = hidden;
    };
  }, []);
  useEffect(() => {
    let stopped = false;
    let src: string | undefined;
    const display = getComputedStyle(ref.current!).getPropertyValue("--names-font");
    import("@/lib/weddings/keepsake")
      .then(({ makePrint }) => makePrint(data, display))
      .then((blob) => {
        if (!stopped) {
          src = URL.createObjectURL(blob);
          setUrl(src);
        }
      })
      .catch(() => {
        if (!stopped) setError(true);
      });
    return () => {
      stopped = true;
      if (src) URL.revokeObjectURL(src);
    };
  }, [data, retry]);
  return (
    <dialog
      data-keepsake=""
      className={css.viewer}
      ref={ref}
      aria-label={card}
      onClose={close}
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          setBack((value) => !value);
        }
      }}
    >
      <div className={css.table}>
        <button
          className={css.close}
          type="button"
          onClick={() => ref.current?.close()}
          aria-label={dismiss}
        >
          <X size={21} />
        </button>
        <div className={css.stage}>
          {url ? (
            <button
              type="button"
              className={css.card}
              data-turned={back}
              onPointerDown={(event) => {
                pointer.current = event.clientX;
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerCancel={() => {
                pointer.current = null;
              }}
              onPointerUp={(event) => {
                if (pointer.current !== null && Math.abs(pointer.current - event.clientX) > 30) {
                  setBack((b) => !b);
                  pointer.current = null;
                }
              }}
              onClick={(e) => {
                if (!e.detail || pointer.current !== null) setBack((b) => !b);
                pointer.current = null;
              }}
              aria-pressed={back}
            >
              <span className={css.read}>{flip}</span>
              <img
                aria-hidden={back}
                width={1200}
                height={1800}
                alt={[
                  first + " & " + second,
                  formatTime(ceremony.time, false, lang),
                  data.looks?.city?.hidden ? "" : data.city,
                ]
                  .filter(Boolean)
                  .join(", ")}
                className={css.front}
                src={url}
                draggable={false}
              />
              <bdi className={css.reverse} aria-hidden={!back} dir="auto">
                <svg
                  viewBox="0 0 200 56"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  aria-hidden
                >
                  <path d="M2 28h63m70 0h63M18 23h32m100 0h32M18 33h32m100 0h32" />
                  {Array.from({ length: 12 }, (_, i) => (
                    <path
                      key={i}
                      d="M100 25C87-4 113-4 100 25"
                      transform={"rotate(" + i * 30 + " 100 28)"}
                    />
                  ))}
                </svg>
                <bdi className={css.pair}>
                  {first} <i>&amp;</i> {second}
                </bdi>
                <time>{formatTime(ceremony.time, events, lang)}</time>
                {venue && <bdi>{venue}</bdi>}
              </bdi>
            </button>
          ) : error ? (
            <button
              type="button"
              className={css.again}
              onClick={() => {
                setError(false);
                setRetry((n) => n + 1);
              }}
            >
              {again}
            </button>
          ) : (
            <LoaderCircle className={css.spinner} aria-hidden />
          )}
        </div>
        <div className={css.tools}>
          {url && (
            <>
              <button type="button" aria-pressed={back} onClick={() => setBack((value) => !value)}>
                <FlipHorizontal2 size={18} />
                {flip}
              </button>
              {back && venue ? (
                <a
                  href={
                    "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(venue)
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MapPin size={17} />
                  {copy(lang).directions}
                </a>
              ) : (
                <a href={url} download="wedding-card.jpg">
                  <Download size={17} />
                  {save}
                </a>
              )}
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}

export function Collect({
  data,
  className,
  disabled,
  children,
}: {
  data: Invitation;
  className: string;
  disabled?: boolean;
  children?: React.ReactNode;
}) {
  const [opened, setOpened] = useState(false);
  const label = labels[data.language || "en"][0];
  if (
    data.looks?.date?.hidden ||
    data.looks?.names?.hidden ||
    !data.first ||
    !data.second ||
    !data.ceremony.time
  )
    return null;
  return (
    <>
      <button
        type="button"
        data-collect=""
        disabled={disabled}
        className={className}
        onClick={() => setOpened(true)}
        aria-label={label}
        title={label}
        aria-haspopup="dialog"
      >
        {children}
      </button>
      {opened && <Print data={data} close={() => setOpened(false)} />}
    </>
  );
}
export function DateActions({ data, editing }: { data: Invitation; editing: boolean }) {
  return (
    <aside data-date-actions="" className={css.actions}>
      <SaveDate data={data} />
      <Collect data={data} disabled={editing} className={css.trigger}>
        {isWatercolour(data.theme) ? (
          <span data-envelope="" aria-hidden>
            <i />
            <b>✦</b>
          </span>
        ) : (
          <svg viewBox="0 0 29 25" stroke="currentColor" fill="none" strokeWidth="1.4" aria-hidden>
            <g className={css.note}>
              <path d="M5 12V2H24V12" />
              <path d="M11 7q-1-4 3.5-2q4.5-2 3.5 2l-3.5 3Z" fill="currentColor" />
            </g>
            <path d="M5 8L1 11V23H28V11L24 8M1 11L14.5 18L28 11M1 23L11 16M28 23L18 16" />
          </svg>
        )}
        {labels[data.language || "en"][0]}
      </Collect>
    </aside>
  );
}
