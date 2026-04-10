import { View, Text, StyleSheet } from 'react-native'
import { COLORS, SPACING } from '@/constants'
import { AppIcon } from '@/components/AppIcon'

export default function MessagesScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.navbar}>
        <Text style={styles.navTitle}>消息</Text>
      </View>
      <View style={styles.empty}>
        <View style={styles.iconWrap}>
          <AppIcon name="chatbubbles-outline" size={48} color={COLORS.labelQuaternary} />
        </View>
        <Text style={styles.emptyTitle}>暂无消息</Text>
        <Text style={styles.emptySub}>加入一个局后，群聊消息会出现在这里</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  navbar: {
    paddingHorizontal: SPACING.xl, paddingTop: 56, paddingBottom: SPACING.md,
  },
  navTitle: { fontSize: 24, fontWeight: '800', color: '#000', letterSpacing: -0.5 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.md, paddingBottom: 80 },
  iconWrap: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
  },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: '#3C3C43' },
  emptySub: { fontSize: 14, color: '#8E8E93', textAlign: 'center', paddingHorizontal: SPACING.xxl },
})
