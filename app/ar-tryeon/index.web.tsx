import { View, Text } from "react-native";

export default function ArTryOnWeb() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
      <Text style={{ fontSize: 18, textAlign: "center" }}>
        AR / Try-On ist im Web nicht verfügbar. Bitte die App in Expo Go auf iOS/Android öffnen.
      </Text>
    </View>
  );
}
