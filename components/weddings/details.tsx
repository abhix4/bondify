import { attendanceSummary, type Language } from "@/lib/weddings/details";
import { useId, type PropsWithChildren } from "react";
import { isArrival, formatTime, sortedEvents, type Invitation } from "@/lib/weddings/model";
import styles from "./details.module.css";

type Props = { data: Invitation };
const captions: Record<Language, [string, string, string, string]> = {
  en: ["Getting here", "Where to stay", "Get in touch", "Which events will you attend?"],
  hi: ["कैसे पहुँचें", "ठहरने की व्यवस्था", "संपर्क करें", "आप किन कार्यक्रमों में शामिल होंगे?"],
  mr: ["कसे पोहोचाल", "निवासाची सोय", "संपर्क साधा", "तुम्ही कोणत्या कार्यक्रमांना येणार आहात?"],
  bn: ["কীভাবে আসবেন", "থাকার ব্যবস্থা", "যোগাযোগ", "কোন কোন অনুষ্ঠানে আসবেন?"],
  ta: ["வழிகாட்டி", "தங்கும் வசதி", "தொடர்பு", "எந்த நிகழ்ச்சிகளில் பங்கேற்பீர்கள்?"],
  te: ["ఎలా చేరుకోవాలి", "వసతి", "సంప్రదించండి", "మీరు ఏ కార్యక్రమాలకు హాజరవుతారు?"],
  ml: ["എങ്ങനെ എത്താം", "താമസ സൗകര്യം", "ബന്ധപ്പെടുക", "ഏതൊക്കെ ചടങ്ങുകളിൽ പങ്കെടുക്കും?"],
  gu: ["કેવી રીતે પહોંચવું", "રહેવાની વ્યવસ્થા", "સંપર્ક કરો", "તમે કયા પ્રસંગોમાં હાજરી આપશો?"],
  pa: ["ਕਿਵੇਂ ਪਹੁੰਚੀਏ", "ਰਿਹਾਇਸ਼", "ਸੰਪਰਕ ਕਰੋ", "ਤੁਸੀਂ ਕਿਹੜੇ ਸਮਾਗਮਾਂ ਵਿੱਚ ਆਓਗੇ?"],
  kn: ["ಇಲ್ಲಿಗೆ ಹೇಗೆ ತಲುಪುವುದು", "ವಸತಿ ವ್ಯವಸ್ಥೆ", "ಸಂಪರ್ಕಿಸಿ", "ನೀವು ಯಾವ ಕಾರ್ಯಕ್ರಮಗಳಿಗೆ ಹಾಜರಾಗುತ್ತೀರಿ?"],
  or: ["କିପରି ପହଞ୍ଚିବେ", "ରହିବାର ବ୍ୟବସ୍ଥା", "ଯୋଗାଯୋଗ କରନ୍ତୁ", "ଆପଣ କେଉଁ କାର୍ଯ୍ୟକ୍ରମରେ ଯୋଗ ଦେବେ?"],
  as: ["কেনেকৈ পাম", "থকাৰ ব্যৱস্থা", "যোগাযোগ কৰক", "আপুনি কোনবোৰ অনুষ্ঠানত যোগ দিব?"],
  ur: ["کیسے پہنچیں", "قیام", "رابطہ", "آپ کن تقریبات میں شرکت کریں گے؟"],
};

const meet: Record<Language, string> = {
  en: "Meet the couple",
  hi: "ये हैं हम",
  mr: "आमची ओळख",
  bn: "আমাদের পরিচয়",
  ta: "எங்களைப் பற்றி",
  te: "మా పరిచయం",
  ml: "ഞങ്ങളെക്കുറിച്ച്",
  gu: "અમારો પરિચય",
  pa: "ਸਾਡੀ ਜਾਣ-ਪਛਾਣ",
  kn: "ನಮ್ಮ ಪರಿಚಯ",
  or: "ଆମର ପରିଚୟ",
  as: "আমাৰ পৰিচয়",
  ur: "ہمارا تعارف",
};

function Rosette() {
  const petal = useId();
  return (
    <svg
      viewBox="-102 -102 204 204"
      fill="none"
      stroke="currentColor"
      strokeWidth=".72"
      aria-hidden
    >
      <defs>
        <g id={petal}>
          <path d="M0 21Q-25 45 0 61Q25 45 0 21ZM0 30Q-11 46 0 55Q11 46 0 30ZM0 67Q-10 69 -13.2 67Q-17 80 -10 85Q-3 92 0 99Q3 92 10 85Q17 80 13.2 67Q10 69 0 67ZM0 71Q-17 77 0 91Q17 77 0 71ZM0 79L0 85" />
          <circle cy="75" r="1.6" />
          <circle cy="94" r="1" />
          <circle cx="17.3" cy="87" r="2" />
        </g>
      </defs>
      {[20, 61, 64, 67].map((r) => (
        <circle key={r} r={r} />
      ))}
      {Array.from({ length: 16 }, (_, i) => (
        <use key={i} href={"#" + petal} transform={"rotate(" + i * 22.5 + ")"} />
      ))}
    </svg>
  );
}

export function Welcome({ data, children }: PropsWithChildren<Props>) {
  const bios = (["first", "second"] as const)
    .map((key) => {
      const index = data[`${key}IntroPhoto`];
      const src = index !== undefined && data.order.includes("gallery") && data.photos[index];
      return { key, src, bio: data[`${key}Intro`]?.trim() };
    })
    .filter(({ bio, src }) => bio || src);
  if (!bios.length && !data.message?.trim()) return null;
  const illustrated = isArrival(data.theme) || bios.some(({ src }) => src);
  return (
    <section className={styles.welcome} data-part="welcome" data-illustrated={illustrated}>
      {children}
      {data.message?.trim() && <p dir="auto">{data.message}</p>}
      {bios.length > 0 && (
        <>
          {illustrated && <h2>{meet[data.language || "en"]}</h2>}
          <dl>
            {bios.map(({ key, src, bio }) => (
              <div key={key} data-intro={key}>
                <dt dir="auto">
                  {src && (
                    <span className={styles.painting}>
                      {isArrival(data.theme) && <Rosette />}
                      <img
                        loading="lazy"
                        decoding="async"
                        src={src}
                        width={300}
                        height={400}
                        alt=""
                      />
                    </span>
                  )}
                  <span>{data[key]}</span>
                </dt>
                <dd dir="auto">{bio}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  );
}

export function Grandparents({ data }: Props) {
  if (!data.grandparents?.trim() || data.looks?.familyText?.hidden) return null;
  return (
    <p className={styles.elders} data-grandparents="" dir="auto">
      {data.grandparents}
    </p>
  );
}

export function Milestones({ data }: Props) {
  const memories = data.milestones?.filter((memory) => memory.text.trim());
  if (!memories?.length || data.looks?.storyText?.hidden) return null;
  return (
    <ol className={styles.memories} data-milestones="">
      {memories.map(({ when, text, photo }, i) => {
        const src = data.order.includes("gallery") && photo !== undefined && data.photos[photo];
        return (
          <li key={i}>
            {src && <img loading="lazy" decoding="async" src={src} alt="" />}
            <div>
              {when.trim() && <strong dir="auto">{when}</strong>}
              <p dir="auto">{text}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// Only recognise actual phone numbers and email addresses, never arbitrary user URLs.
function contactLinks(text: string) {
  return text.split(/([\w.+-]+@[\w.-]+\.[a-z]{2,}|\+?\d[\d ().-]{5,21}\d)/gi).map((part, i) => {
    if (i % 2 === 0) return part;
    const email = part.includes("@");
    const number = part.replace(/[^+\d]/g, "");
    if (!email && !/^\+?\d{7,15}$/.test(number)) return part;
    return (
      <a key={i} dir="ltr" href={email ? "mailto:" + part : "tel:" + number}>
        {part}
      </a>
    );
  });
}

export function Guide({ data, children }: PropsWithChildren<Props>) {
  const labels = captions[data.language || "en"];
  if (!data.travel?.trim() && !data.stay?.trim() && !data.contact?.trim()) return null;
  return (
    <section className={styles.guide} data-part="guide">
      {children}
      {(["travel", "stay", "contact"] as const).map((key, i) => {
        const text = data[key]?.trim();
        return (
          text && (
            <div key={key} data-guide={key}>
              <h2>{labels[i]}</h2>
              <p dir="auto">{key === "contact" ? contactLinks(text) : text}</p>
            </div>
          )
        );
      })}
    </section>
  );
}

export function Hashtag({ data }: Props) {
  const tag = data.hashtag?.replace(/[#\s]+/gu, "");
  if (!tag) return null;
  return <bdi className={styles.hashtag}>#{tag}</bdi>;
}

function choices(data: Invitation) {
  if (!data.rsvpEvents || !data.order.includes("events")) return [];
  return sortedEvents(data)
    .filter((event) => event.name.trim())
    .map((event, i) => {
      const name = event.name.trim().replace(/\s+/g, " ");
      // Preserve a unique schedule number, including when two events have the same name.
      const brief =
        name.length <= 20 ? name : name.slice(0, 19).replace(/[\uD800-\uDBFF]$/, "") + "…";
      return { ...event, value: i + 1 + ". " + brief };
    });
}

export function rsvpNoteLimit(data: Invitation) {
  return 500 - attendanceSummary(choices(data).map(({ value }) => value)).length;
}

export function Attendance({ data }: Props) {
  const events = choices(data);
  if (!events.length) return null;
  return (
    <fieldset className={styles.attendance}>
      <legend>{captions[data.language || "en"][3]}</legend>
      {events.map(({ name, time, value }) => (
        <label key={value}>
          <input type="checkbox" name="occasions" value={value} />
          <span>
            <bdi>{name}</bdi>
            {time && (
              <small dir="auto" suppressHydrationWarning>
                {formatTime(time, true, data.language)}
              </small>
            )}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
