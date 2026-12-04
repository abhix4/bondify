type BiodataField = {
  editorId?: string;
  label: string;
  value: string;
};

type BiodataForm = {
  personalDetails: BiodataField[];
  familyDetails: BiodataField[];
  contactDetails: BiodataField[];
};
