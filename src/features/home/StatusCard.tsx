import {Text, View} from 'react-native';

import {styles} from '../../styles/appStyles';

export function StatusCard({label, value}: {label: string; value: string}) {
  return (
    <View style={styles.statusCard}>
      <Text style={styles.statusCardLabel}>{label}</Text>
      <Text style={styles.statusCardValue}>{value}</Text>
    </View>
  );
}
