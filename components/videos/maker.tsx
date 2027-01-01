"use client";

import { Price, useShop } from "@/components/store/shop";
import { delivered } from "@/components/store/client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, Check, Clapperboard, Download, LoaderCircle, Play } from "lucide-react";
import Signature from "@/components/signature";
import { DialogPanel } from "@/components/ui/dialog-panel";
import {
  blankDetails,
  editorPath,
  fonts as fontOptions,
  invitationText,
  sampleDetails,
  supports,
  templates,
  timeline,
  type Details,
  type Font,
  type Occasion,
} from "@/lib/videos/invitation";
import { loadArtwork, loadLettering } from "@/lib/videos/render";
import { recordInvitation, type Music } from "@/lib/videos/export";
import Player from "./player";
import Thumbnail, { useArtwork } from "./thumbnail";
import DetailsForm, { type Focus } from "./details";
import Media from "./media";
import fonts from "../weddings/scripts.module.css";
import css from "./maker.module.css";

type ExportState = { progress: number } | { url: string; extension: string } | { error: string };

export default function VideoMaker({
  initialId,
  occasion,
}: {
  initialId: string;
  occasion: Occasion;
}) {
  const { unlock } = useShop();
  const [id, setId] = useState(initialId);
  const template = templates.find((t) => t.id === id)!;
  const { art, failed, retry } = useArtwork(template);
  const [values, setValues] = useState(() => blankDetails(occasion));
  const [demo, setDemo] = useState(true);
  const [photos, setPhotos] = useState<HTMLImageElement[]>([]);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");
  const [music, setMusic] = useState<Music>();
  const [font, setFont] = useState<Font>("Original");
  const [ink, setInk] = useState("");
  const [focus, setFocus] = useState<Focus | { photo: number }>("cover");
  const [tab, setTab] = useState("Details");
  const [preview, setPreview] = useState(false);
  const [output, setOutput] = useState<ExportState>();
  const recording = useRef<AbortController | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const details = useMemo(
    () =>
      invitationText(
        demo
          ? { ...sampleDetails(occasion, values.language, template), reverse: values.reverse }
          : values,
      ),
    [demo, occasion, values, template],
  );
  const scene = useMemo(
    () => art && { template, art, details, photos, font, ink },
    [template, art, details, photos, font, ink],
  );
  const timing = timeline(details, photos.length, template);
  const page =
    typeof focus === "number"
      ? timing.eventsStart + focus
      : typeof focus === "object"
        ? timing.photosStart + focus.photo
        : focus === "closing"
          ? timing.closing
          : focus === "family" && timing.family
            ? 1
            : 0;
  const cue = page ? timing.startAt(page) + timing.secondsAt(page) / 2 : 0;
  const url = output && "url" in output ? output.url : null;
  useEffect(
    () => () => {
      recording.current?.abort();
    },
    [],
  );
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );

  // A newly encountered script may need its own local font before drawing.
  const [ready, setReady] = useState<Details>();
  useEffect(() => {
    let active = true;
    loadLettering(details)
      .then(() => {
        if (active) setReady(details);
      })
      .catch(() => {
        if (active) setError("Couldn’t load the lettering. Please reload.");
      });
    return () => {
      active = false;
    };
  }, [details]);

  function close() {
    recording.current?.abort();
    recording.current = null;
    setOutput(undefined);
  }
  async function create() {
    if (!scene || demo || ready !== details || reading || recording.current) return;
    const controller = new AbortController();
    recording.current = controller;
    try {
      const grant = await unlock({ key: "video:" + id });
      if (!grant || controller.signal.aborted) return;
      setOutput({ progress: 0 });
      const cleanArt =
        grant.assets && !template.tradition
          ? await loadArtwork(template, false, grant.assets)
          : scene.art;
      const file = await recordInvitation(
        { ...scene, art: cleanArt, originals: grant.assets },
        music,
        controller.signal,
        (progress) => setOutput({ progress }),
      );
      if (!controller.signal.aborted) delivered(grant.order);
      if (!controller.signal.aborted)
        setOutput({
          url: URL.createObjectURL(file),
          extension: file.type === "video/mp4" ? "mp4" : "webm",
        });
    } catch (err) {
      if (!controller.signal.aborted)
        setOutput({
          error:
            err instanceof Error ? err.message : "Couldn’t create this video. Please try again.",
        });
    } finally {
      if (recording.current === controller) recording.current = null;
    }
  }
  function submit() {
    setTab("Details");
    // Start audio in the click handler. Reveal the form before focusing an invalid input.
    if (form.current?.checkValidity()) void create();
    else requestAnimationFrame(() => form.current?.reportValidity());
  }

  return (
    <main className={css.maker + " " + fonts.scripts}>
      <header className={css.bar}>
        <Signature />
        <Link href="/videos" aria-label="All videos">
          <ArrowLeft size={18} /> <span>All videos</span>
        </Link>
        <h1>{template.name}</h1>
        <button
          className="app-button"
          onClick={submit}
          disabled={!scene || ready !== details || reading || !!output}
        >
          <Clapperboard size={18} />
          Create video <Price compact sku={"video:" + id} />
        </button>
      </header>
      <div className={css.workspace} data-tab={tab}>
        <div className={css.tabs}>
          {["Templates", "Details"].map((label) => (
            <button key={label} aria-pressed={tab === label} onClick={() => setTab(label)}>
              {label}
            </button>
          ))}
        </div>
        <section aria-label="Video templates" className={css.templates}>
          <h2>Templates</h2>
          <div className={css.grid}>
            {templates
              .filter((t) => supports(t, occasion))
              .map((item) => (
                <button
                  key={item.id}
                  aria-pressed={id === item.id}
                  onClick={() => {
                    if (id !== item.id) {
                      setId(item.id);
                      setInk("");
                      setFocus("cover");
                      window.history.replaceState(null, "", editorPath(item, occasion));
                    }
                  }}
                >
                  <Thumbnail template={item} occasion={occasion} />
                  {id === item.id && (
                    <i>
                      <Check size={16} strokeWidth={3} />
                    </i>
                  )}
                  {item.name} <Price compact sku={"video:" + item.id} />
                </button>
              ))}
          </div>
          <button className={"app-button " + css.next} onClick={() => setTab("Details")}>
            Add your details
          </button>
        </section>
        <section className={css.stage} aria-label="Video preview">
          {failed ? (
            <button className="app-button is-secondary" onClick={retry}>
              Retry loading template
            </button>
          ) : scene ? (
            <Player
              scene={scene}
              cue={cue}
              ready={ready === details}
              busy={!!output || preview}
              music={music}
              demo={demo}
            />
          ) : (
            <LoaderCircle className="animate-spin" aria-label="Loading video" />
          )}
        </section>
        <form
          ref={form}
          className={css.details}
          onSubmit={(e) => {
            e.preventDefault();
            void create();
          }}
        >
          <DetailsForm
            template={template}
            values={values}
            change={(details, focus, keepDemo) => {
              setValues(details);
              if (!keepDemo) setDemo(false);
              setFocus(focus);
            }}
          />
          <details className={css.extra}>
            <summary>Lettering &amp; colour</summary>
            <div>
              <label>
                Display font
                <select value={font} onChange={(e) => setFont(e.target.value as Font)}>
                  {fontOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </label>
              <div className={css.row}>
                <label>
                  Text colour{" "}
                  <input
                    type="color"
                    value={ink || template.ink}
                    onChange={(e) => setInk(e.target.value)}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setInk("");
                    setFont("Original");
                  }}
                >
                  Reset
                </button>
              </div>
            </div>
          </details>
          <Media
            photos={photos}
            updatePhotos={(photos, photo) => {
              setPhotos(photos);
              setFocus({ photo });
            }}
            reading={reading}
            setReading={setReading}
            music={music}
            setMusic={setMusic}
          />
          {error && <p role="alert">{error}</p>}
          <p className={css.note}>{timing.duration} seconds · Portrait · Made on this device</p>
          <button
            type="button"
            className="app-button"
            disabled={!scene || ready !== details || reading || !!output}
            onClick={() => setPreview(true)}
          >
            <Play size={18} /> Preview video
          </button>
        </form>
      </div>
      {preview && scene && (
        <Dialog.Root open onOpenChange={setPreview}>
          <DialogPanel
            blurBackdrop={false}
            className={css.preview}
            title="Video preview"
            description={template.name + " · " + occasion}
            footer={
              <button
                type="button"
                className="app-button"
                onClick={() => {
                  setPreview(false);
                  submit();
                }}
              >
                <Clapperboard size={18} />
                Create video <Price compact sku={"video:" + id} />
              </button>
            }
          >
            <Player scene={scene} music={music} autoPlay demo={demo} />
          </DialogPanel>
        </Dialog.Root>
      )}
      {output && (
        <Dialog.Root
          open
          onOpenChange={(open) => {
            if (!open) close();
          }}
        >
          <DialogPanel
            className={css.result}
            title={
              "url" in output
                ? "Your video is ready"
                : "progress" in output
                  ? "Creating your video"
                  : "Video unavailable"
            }
            description={
              "url" in output
                ? "Preview your invitation before downloading."
                : "progress" in output
                  ? "Keep this tab open while your video is being created."
                  : output.error
            }
          >
            {"progress" in output ? (
              <>
                <progress max={100} value={output.progress} aria-label="Creating video" />
                <button className="app-button is-secondary" onClick={close}>
                  Cancel
                </button>
              </>
            ) : "url" in output ? (
              <>
                <video src={output.url} controls playsInline aria-label="Finished invitation" />
                <a
                  className="app-button"
                  href={output.url}
                  download={"invitation." + output.extension}
                >
                  <Download />
                  Download {output.extension.toUpperCase()}
                </a>
              </>
            ) : (
              <button className="app-button" onClick={close}>
                Back to editor
              </button>
            )}
          </DialogPanel>
        </Dialog.Root>
      )}
    </main>
  );
}
