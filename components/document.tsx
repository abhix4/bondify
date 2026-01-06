// MyDocument.tsx
import React from "react";
import { Document, Page, Text, View, StyleSheet, Image } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { fontFamily: "Times-Roman", padding: 20 },
  heading: { fontSize: 18, marginBottom: 10 },
  section: { width: 300, margin: 20, paddingHorizontal: 20 },
  borderedBox: {
    border: "1px solid #f9ec63",
    padding: 20,
    marginBottom: 10,
    height: "100%",
  },
  image: {
    width: 60,
    height: 60,
    marginBottom: 6,
    alignSelf: "center",
  },
  row: {
    flexDirection: "row",
    marginBottom: 4,
    width: 800,
    justifyContent: "space-between",
  },
  label: {
    width: 170,
    fontSize: 14,
    fontWeight: "medium",
  },
  value: {
    minWidth: 100,
    fontSize: 14,
    flex: 1,
  },
});

export default function MyDocument({
  userData,
  customData,
}: {
  userData: BiodataForm;
  customData?: any;
}) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.borderedBox} wrap={false}>
          <Image style={styles.image} src={customData.imageUrl || "/ganesha.png"} />

          <View style={styles.section}>
            <Text style={styles.heading}>Personal Details</Text>
            {userData.personalDetails.map((row, index) => (
              <View style={styles.row}>
                <Text style={styles.label}>{row.label}</Text>
                <Text style={styles.value}>{":        " + row.value}</Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.heading}>Family Details</Text>
            {userData.familyDetails.map((row, index) => (
              <View style={styles.row}>
                <Text style={styles.label}>{row.label}</Text>
                <Text style={styles.value}>{":        " + row.value}</Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.heading}>Contact Details</Text>
            {userData.contactDetails.map((row, index) => (
              <View style={styles.row}>
                <Text style={styles.label}>{row.label}</Text>
                <Text style={styles.value}>{":        " + row.value}</Text>
              </View>
            ))}
          </View>
        </View>
      </Page>
    </Document>
  );
}
