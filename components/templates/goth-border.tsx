import React from "react";
import { Document, Page, Text, View, StyleSheet, Image, Font } from "@react-pdf/renderer";
Font.registerHyphenationCallback((word) => [word]);
export default function GothTemplate({
  userData,
  customData,
}: {
  userData: BiodataForm;
  customData?: any;
}) {
  const styles = StyleSheet.create({
     page: { fontFamily: customData.font, padding: 20 },
     heading: { fontSize: customData.headerSize, marginBottom: 10, textAlign:"left" },
     section: { minWidth: 400, margin: 10, paddingHorizontal: 10, },
     borderedBox: {
      
       position: "relative",
       padding: 60,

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
       maxWidth: 800,
       justifyContent: "center",
     },
     label: {
       textAlign:"left",
       width: 190,
       fontSize: customData.sectionSize,
       fontWeight: "medium",
     },
     equal:{
       fontSize: customData.sectionSize,
       fontWeight: "medium",
     },
     value: {
       width:190,
       marginLeft: 10,
       fontSize: customData.sectionSize,
       flex: 1,
     },
   });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.borderedBox} wrap={false}>
          <Image style={styles.image} src={customData.imageUrl} />
          <Image style={styles.borderStyle} src="/border.png" />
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
                                 <Text style={styles.equal}>{":" }</Text>
                                 <Text style={styles.value}>{ row.value}</Text>
                               </View>
                             ))}
                           </View>
                 
                           <View style={styles.section}>
                             <Text style={styles.heading}>Family Details</Text>
                             {userData.familyDetails.map((row, index) => (
                               <View style={styles.row} key={index}>
                                 <Text style={styles.label}>{row.label}</Text>
                                 <Text style={styles.equal}>{":" }</Text>
                                 <Text style={styles.value}>{ row.value}</Text>
                               </View>
                             ))}
                           </View>
                 
                           <View style={styles.section}>
                             <Text style={styles.heading}>Contact Details</Text>
                             {userData.contactDetails.map((row, index) => (
                               <View style={styles.row} key={index}>
                                 <Text style={styles.label}>{row.label}</Text>
                                 <Text style={styles.equal}>{":" }</Text>
                                 <Text style={styles.value}>{row.value}</Text>
                               </View>
                             ))}
                           </View>
        </View>
      </Page>
    </Document>
  );
}
