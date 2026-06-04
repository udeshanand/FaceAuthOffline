import {Pressable, ScrollView, StatusBar, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import type {ModelRuntimeSummary} from '../../types/auth';
import {styles} from '../../styles/appStyles';
import {StatusCard} from './StatusCard';

type HomeScreenProps = {
  enrolledCount: number;
  modelRuntime: ModelRuntimeSummary;
  onStartAuth: () => void;
  onStartEnroll: () => void;
};

export function HomeScreen({
  enrolledCount,
  modelRuntime,
  onStartAuth,
  onStartEnroll,
}: HomeScreenProps) {
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#0B1220" />
      <ScrollView
        style={styles.homeScroll}
        contentContainerStyle={styles.homeContent}>
        <View style={styles.homeHero}>
          <Text style={styles.homeKicker}>NHAI offline authentication</Text>
          <Text style={styles.homeTitle}>Field FaceAuth</Text>
          <Text style={styles.homeCopy}>
            Mobile-first face verification for zero-network field locations,
            with local AI checks before every enrollment and verification.
          </Text>
        </View>

        <View style={styles.homeStatusGrid}>
          <StatusCard label="Offline" value="Ready" />
          <StatusCard label="Liveness" value="Always on" />
          <StatusCard label="Model" value={modelRuntime.label} />
          <StatusCard label="Enrolled" value={`${enrolledCount}`} />
        </View>

        <View style={styles.homeActions}>
          <Pressable style={styles.homePrimaryAction} onPress={onStartAuth}>
            <Text style={styles.homePrimaryActionText}>
              Start Authentication
            </Text>
          </Pressable>
          <Pressable style={styles.homeSecondaryAction} onPress={onStartEnroll}>
            <Text style={styles.homeSecondaryActionText}>Enroll Personnel</Text>
          </Pressable>
          <Pressable style={styles.homeSecondaryAction}>
            <Text style={styles.homeSecondaryActionText}>View Offline Logs</Text>
          </Pressable>
        </View>

        <View style={styles.homeSection}>
          <Text style={styles.homeSectionTitle}>Today's Build Focus</Text>
          <Text style={styles.homeBullet}>Passive liveness confidence</Text>
          <Text style={styles.homeBullet}>Face quality and one-face checks</Text>
          <Text style={styles.homeBullet}>
            Local enrollment and verification flow
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
