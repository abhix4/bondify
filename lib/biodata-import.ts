export type ImportField = { section: keyof BiodataForm; label: string; value: string };

const definitions: Record<keyof BiodataForm, Record<string, string[]>> = {
  personalDetails: {
    "Full Name": [
      "name",
      "full name",
      "candidate name",
      "bride name",
      "groom name",
      "name of bride",
      "name of groom",
    ],
    "Date of Birth": ["date of birth", "dob", "birth date", "d o b"],
    "Current City": ["current city", "city of residence", "residing in"],
    "Place of Birth": ["place of birth", "birth place", "birthplace"],
    "Time of Birth": ["time of birth", "birth time"],
    Age: ["age"],
    Gender: ["gender", "sex"],
    Rashi: ["rashi", "raashi", "zodiac sign"],
    Nakshatra: ["nakshatra", "birth star"],
    Complexion: ["complexion", "skin tone"],
    Height: ["height"],
    Weight: ["weight"],
    Education: ["education", "qualification", "educational qualification", "highest qualification"],
    Occupation: ["occupation", "profession", "job", "designation"],
    Income: ["income", "annual income", "salary", "annual salary"],
    Religion: ["religion"],
    Caste: ["caste", "community"],
    Gotra: ["gotra", "gothra"],
    "Mother Tongue": ["mother tongue", "native language"],
    "Marital Status": ["marital status"],
    Hobbies: ["hobbies", "interests"],
    "Blood Group": ["blood group", "blood type"],
  },
  familyDetails: {
    "Father Name": ["father name", "fathers name", "name of father"],
    "Father Occupation": ["father occupation", "fathers occupation", "father profession"],
    "Mother Name": ["mother name", "mothers name", "name of mother"],
    "Mother Occupation": ["mother occupation", "mothers occupation", "mother profession"],
    Siblings: ["siblings", "brothers and sisters"],
    Brothers: ["brothers", "number of brothers"],
    Sisters: ["sisters", "number of sisters"],
  },
  contactDetails: {
    "Phone Number": [
      "phone number",
      "phone",
      "mobile",
      "mobile number",
      "contact number",
      "telephone",
      "whatsapp",
    ],
    "Resident Address": [
      "resident address",
      "residential address",
      "present address",
      "current address",
      "address",
    ],
    "Permanent Address": ["permanent address"],
    Email: ["email", "email id", "e mail", "e mail id", "email address"],
  },
};

function normalize(label: string): string {
  return label
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const aliases = new Map(
  (Object.entries(definitions) as [keyof BiodataForm, Record<string, string[]>][]).flatMap(
    ([section, labels]) =>
      Object.entries(labels).flatMap(([label, names]) =>
        names.map((name) => [name, { section, label }] as const),
      ),
  ),
);

const headings: Record<string, keyof BiodataForm> = {
  personal: "personalDetails",
  "personal details": "personalDetails",
  "personal information": "personalDetails",
  family: "familyDetails",
  "family details": "familyDetails",
  "family information": "familyDetails",
  contact: "contactDetails",
  "contact details": "contactDetails",
  "contact information": "contactDetails",
};

export function fieldKey(label: string) {
  const key = normalize(label);
  return normalize(aliases.get(key)?.label ?? key);
}

function splitKnownPrefix(line: string): [string, string] | undefined {
  // Check the longest prefixes first so, for example, "Father Name" is never "Name".
  const words = [...line.matchAll(/\S+/g)];
  for (const word of words.slice(0, 5).reverse()) {
    const end = (word.index ?? 0) + word[0].length;
    const label = line.slice(0, end);
    if (aliases.has(normalize(label))) return [label, line.slice(end).trim()];
  }
}

export function findBiodataFields(pages: string[]): ImportField[] {
  const fields = new Map<string, ImportField>();
  let section: keyof BiodataForm = "personalDetails";
  for (const page of pages) {
    const lines = page
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    for (let index = 0; index < lines.length; index++) {
      const line = lines[index];
      const heading = headings[normalize(line).replace(/ continued$/, "")];
      if (heading) {
        section = heading;
        continue;
      }
      const separated =
        line.match(/^([^:：]{1,45})\s*[:：]\s*(.*)$/) ?? line.match(/^(.{1,45}?)\s{2,}(.+)$/);
      const pair = separated ? [separated[1], separated[2]] : splitKnownPrefix(line);
      if (!pair) continue;
      const rawLabel = pair[0].trim();
      const known = aliases.get(normalize(rawLabel));
      // Unknown labels need an explicit colon and a textual label.
      if (!known && (!/[:：]/.test(line) || !/^\p{L}[\p{L}\p{N} .’'()/&-]{1,44}$/u.test(rawLabel)))
        continue;
      let value = pair[1].replace(/^\s*[:：]\s*/, "").trim();
      const next = lines[index + 1];
      if (
        !value &&
        known &&
        next &&
        !/[:：]/.test(next) &&
        !headings[normalize(next)] &&
        !splitKnownPrefix(next)
      ) {
        value = next;
        index++;
      }
      if (!value || /^[-–—]+$/.test(value)) continue;
      const field = { section: known?.section ?? section, label: known?.label ?? rawLabel, value };
      const key = `${field.section}:${fieldKey(field.label)}`;
      if (!fields.has(key)) fields.set(key, field);
    }
  }
  return [...fields.values()];
}

export function mergeBiodataFields(
  data: BiodataForm,
  fields: ImportField[],
  createId: () => string,
): BiodataForm {
  const next = {
    personalDetails: [...data.personalDetails],
    familyDetails: [...data.familyDetails],
    contactDetails: [...data.contactDetails],
  };

  for (const field of fields) {
    const rows = next[field.section];
    const index = rows.findIndex((row) => fieldKey(row.label) === fieldKey(field.label));
    if (index === -1) rows.push({ editorId: createId(), label: field.label, value: field.value });
    else rows[index] = { ...rows[index], value: field.value };
  }
  return next;
}
