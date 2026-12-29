import { templates } from "./templates";
import { buildScene, defaultCustomization } from "./editor-scene";

export const exampleBiodata: BiodataForm = {
  personalDetails: [
    { label: "Full Name", value: "Ananya Sharma" },
    { label: "Date of Birth", value: "14 May 1998" },
    { label: "Height", value: "5 ft 5 in" },
    { label: "Education", value: "M.Arch" },
    { label: "Occupation", value: "Architect" },
    { label: "Current City", value: "Jaipur, Rajasthan" },
    { label: "Mother Tongue", value: "Hindi" },
    { label: "Rashi", value: "Vrishabha" },
    { label: "Nakshatra", value: "Rohini" },
  ],
  familyDetails: [
    { label: "Father Name", value: "Vikas Sharma" },
    { label: "Father Occupation", value: "Business owner" },
    { label: "Mother Name", value: "Meera Sharma" },
    { label: "Mother Occupation", value: "Teacher" },
    { label: "Siblings", value: "One younger brother" },
  ],
  contactDetails: [
    { label: "Phone Number", value: "+91 XXXXX XXXXX" },
    { label: "Email", value: "ananya@example.com" },
    { label: "Resident Address", value: "Jaipur, Rajasthan" },
  ],
};

const secondProfile: BiodataForm = {
  personalDetails: [
    { label: "Full Name", value: "Rohan Mehta" },
    { label: "Date of Birth", value: "8 March 1996" },
    { label: "Height", value: "5 ft 11 in" },
    { label: "Education", value: "B.Tech, MBA" },
    { label: "Occupation", value: "Product Manager" },
    { label: "Current City", value: "Mumbai, Maharashtra" },
    { label: "Mother Tongue", value: "Gujarati" },
    { label: "Rashi", value: "Tula" },
    { label: "Nakshatra", value: "Swati" },
  ],
  familyDetails: [
    { label: "Father Name", value: "Rajesh Mehta" },
    { label: "Father Occupation", value: "Chartered Accountant" },
    { label: "Mother Name", value: "Kavita Mehta" },
    { label: "Mother Occupation", value: "Professor" },
    { label: "Siblings", value: "One elder sister" },
  ],
  contactDetails: [
    { label: "Phone Number", value: "+91 XXXXX XXXXX" },
    { label: "Email", value: "rohan@example.com" },
    { label: "Resident Address", value: "Ahmedabad, Gujarat" },
  ],
};

export function exampleFor(template: string, withPhoto = false) {
  return templates.find((t) => t.name === template)?.model === "rohan"
    ? { data: secondProfile, photos: withPhoto ? ["/invitation/rohan.webp"] : [] }
    : { data: exampleBiodata, photos: withPhoto ? ["/invitation/portrait.webp"] : [] };
}

export function exampleScene(template: string, withPhoto?: boolean) {
  const { data, photos } = exampleFor(template, withPhoto);
  return buildScene(data, defaultCustomization, template, photos);
}
