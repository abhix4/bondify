import React from "react";
import { Document, Page, Text, View, StyleSheet, Image, Font } from "@react-pdf/renderer";
Font.registerHyphenationCallback((word) => [word]);
export default function BasicTemplate({
  userData,
  customData,
  userImages,
}: {
  userData: BiodataForm;
  customData?: any;
  userImages?: any;
}) {
  const styles = StyleSheet.create({
    page: { fontFamily: customData.font, padding: 20 },
    heading: {
      fontSize: customData.headerSize,
      marginBottom: 10,
      textAlign: "left",
      color: customData.headerColor,
    },
    section: { minWidth: 400, margin: 10, paddingHorizontal: 10 },
    borderedBox: {
      border: `1px solid ${customData.borderColor}`,
      position: "relative",
      padding: 60,
      backgroundColor: customData.backgroundColor,
      height: "100%",
    },
    imageBox: {
      border: `1px solid ${customData.borderColor}`,
      padding: 28,
      backgroundColor: customData.backgroundColor,
      flexDirection: "row",
      justifyContent: "center",
      gap: 12,
      flexWrap: "wrap",
      height: "100%",
      // ❌ remove height: "100%"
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
    userImage: {
      width: "47%", // ⭐ grid column width
      height: 400, // fixed height = stable layout
      marginBottom: 12, // grid gap
      objectFit: "cover",
    },

    row: {
      flexDirection: "row",

      marginBottom: 4,
      maxWidth: 800,
      justifyContent: "center",
    },
    label: {
      textAlign: "left",
      width: 190,
      fontSize: customData.sectionSize,
      fontWeight: "medium",

      color: customData.labelColor,
    },
    equal: {
      fontSize: customData.sectionSize,
      fontWeight: "medium",
      color: customData.labelColor,
    },
    value: {
      width: 190,
      marginLeft: 10,
      fontSize: customData.sectionSize,
      flex: 1,
      color: customData.valueColor,
    },
  });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.borderedBox} wrap={false}>
          <Image style={styles.image} src={customData.imageUrl || "/ganesha.png"} />
          {customData.headerText && (
            <Text
              style={{
                textAlign: "center",
                marginTop: 10,
                marginBottom: 10,
                fontSize: 12,
                color: customData.headerColor,
              }}
            >
              {customData.headerText}
            </Text>
          )}

          <View style={styles.section}>
            <Text style={styles.heading}>Personal Details</Text>
            {userData.personalDetails.map((row, index) => (
              <View style={styles.row} key={index}>
                <Text style={styles.label}>{row.label}</Text>
                <Text style={styles.equal}>{":"}</Text>
                <Text style={styles.value}>{row.value}</Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.heading}>Family Details</Text>
            {userData.familyDetails.map((row, index) => (
              <View style={styles.row} key={index}>
                <Text style={styles.label}>{row.label}</Text>
                <Text style={styles.equal}>{":"}</Text>
                <Text style={styles.value}>{row.value}</Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.heading}>Contact Details</Text>
            {userData.contactDetails.map((row, index) => (
              <View style={styles.row} key={index}>
                <Text style={styles.label}>{row.label}</Text>
                <Text style={styles.equal}>{":"}</Text>
                <Text style={styles.value}>{row.value}</Text>
              </View>
            ))}
          </View>
        </View>
      </Page>

      {userImages.url.length > 0 && (
        <Page size="A4" style={styles.page}>
          <Text
            style={{
              textAlign: "center",
              marginTop: 10,
              marginBottom: 10,
              fontSize: 14,
              color: customData.headerColor,
            }}
          >
            Photographs
          </Text>
          <View style={styles.imageBox} wrap={false}>
            {userImages.url.map((url: string, index: number) => (
              <Image style={styles.userImage} key={index} src={url} />
            ))}
          </View>
        </Page>
      )}
    </Document>
  );
}
