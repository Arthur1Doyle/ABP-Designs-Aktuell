import { View, Text } from 'react-native';

export default function ArTryOnWeb() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Text style={{ fontSize: 18, textAlign: 'center' }}>
        AR Try-On is not available on web. Open the app in Expo Go on iOS or Android.
      </Text>
    </View>
  );
}
