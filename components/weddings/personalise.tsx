"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { PenLine, X, ArrowRight } from "lucide-react";
import { readDetails, saveDetails, type Personal } from "@/lib/weddings/try-on";
import css from "./fitting.module.css";

export function usePersonal() {
  const [details, setDetails] = useState<Personal | null>(null);
  useEffect(() => {
    function sync() {
      setDetails(readDetails());
    }
    sync();
    window.addEventListener("pageshow", sync);
    return () => window.removeEventListener("pageshow", sync);
  }, []);
  return {
    details,
    change: (next: Personal | null) => {
      saveDetails(next);
      setDetails(next);
    },
  };
}

export function Personalise({
  details,
  change,
  compact = false,
}: ReturnType<typeof usePersonal> & { compact?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [show, setShow] = useState(false);
  const label = details ? "Edit your details" : "Try your names";
  function finish(next: Personal | null) {
    dialog.current?.close();
    change(next);
  }
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const get = (key: string) => String(fields.get(key) ?? "").trim();
    finish({ first: get("first"), second: get("second"), city: get("city"), time: get("time") });
  }
  return (
    <>
      <button
        type="button"
        className={
          compact ? `app-button is-quiet ${css.edit}` : `app-button is-secondary ${css.try}`
        }
        aria-label={label}
        title={label}
        onClick={() => {
          setShow(true);
          dialog.current?.showModal();
        }}
      >
        <PenLine size={compact ? 17 : 15} strokeWidth={1.8} />
        <span>{label}</span>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="invitation-fitting"
        className={`ui-dialog ${css.sheet}`}
        onClose={() => setShow(false)}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        {show && (
          <>
            <div className="dialog-heading">
              <h2 id="invitation-fitting">Make it yours</h2>
              <button
                className="app-button is-icon dialog-close"
                type="button"
                aria-label="Close"
                onClick={() => dialog.current?.close()}
              >
                <X size={19} />
              </button>
            </div>
            <form className="dialog-body" onSubmit={save}>
              <p className="dialog-description">See your names on every invitation.</p>
              <div className={css.pair}>
                <label>
                  Your name
                  <input
                    name="first"
                    autoFocus
                    required
                    pattern=".*\S.*"
                    maxLength={60}
                    placeholder="Mira"
                    defaultValue={details?.first}
                    dir="auto"
                  />
                </label>
                <label>
                  Partner’s name
                  <input
                    name="second"
                    required
                    pattern=".*\S.*"
                    maxLength={60}
                    placeholder="Kabir"
                    defaultValue={details?.second}
                    dir="auto"
                  />
                </label>
              </div>
              <label>
                Wedding city <small>Optional</small>
                <input
                  name="city"
                  maxLength={80}
                  placeholder="Udaipur"
                  defaultValue={details?.city}
                  dir="auto"
                />
              </label>
              <label>
                Wedding date and time (IST) <small>Optional</small>
                <input
                  name="time"
                  type="datetime-local"
                  min="1000-01-01T00:00"
                  max="9999-12-30T23:59"
                  defaultValue={details?.time}
                />
              </label>
              <button className={`app-button ${css.apply}`}>
                Preview with your names <ArrowRight size={16} />
              </button>
              {details ? (
                <button
                  type="button"
                  className={`app-button is-quiet ${css.reset}`}
                  onClick={() => finish(null)}
                >
                  Restore sample details
                </button>
              ) : (
                <p className={css.hint}>Your preview details stay in this tab.</p>
              )}
            </form>
          </>
        )}
      </dialog>
    </>
  );
}
