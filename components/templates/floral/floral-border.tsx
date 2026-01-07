import React from "react";
import { Document, Page, Text, View, StyleSheet, Image } from "@react-pdf/renderer";

export default function FloralTemplate({
  userData,
  customData,
}: {
  userData: BiodataForm;
  customData?: any;
}) {
  const styles = StyleSheet.create({
    page: { fontFamily: customData.font, padding: 20 },
    heading: { fontSize: customData.headerSize, marginBottom: 10 },
    section: { width: 300, margin: 20, paddingHorizontal: 20 },
    borderedBox: {
      position: "relative",
      padding: 60,
      paddingTop: 120,
      height: "100%",
    },
    borderStyle: {
      position: "absolute",
      opacity: 80,
      top: 0,
      left: 0,
      height: "100%",
      width: "100%",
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
      fontSize: customData.sectionSize,
      fontWeight: "medium",
    },
    value: {
      minWidth: 100,
      fontSize: customData.sectionSize,
      flex: 1,
    },
  });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.borderedBox} wrap={false}>
          {/* <Image style={styles.image} src={customData.imageUrl || "/ganesha.png"} /> */}
          <Image style={styles.borderStyle} src="/temp-floral.png" />
          {customData.headerText && (
            <Text style={{ textAlign: "center", marginTop: 10, marginBottom: 10, fontSize: 12 }}>
              {customData.headerText}
            </Text>
          )}

          <View style={styles.section}>
            <Text style={styles.heading}>Personal Details</Text>
            {userData.personalDetails.map((row, index) => (
              <View style={styles.row} key={index}>
                <Text style={styles.label}>{row.label}</Text>
                <Text style={styles.value}>{":        " + row.value}</Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.heading}>Family Details</Text>
            {userData.familyDetails.map((row, index) => (
              <View style={styles.row} key={index}>
                <Text style={styles.label}>{row.label}</Text>
                <Text style={styles.value}>{":        " + row.value}</Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.heading}>Contact Details</Text>
            {userData.contactDetails.map((row, index) => (
              <View style={styles.row} key={index}>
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
