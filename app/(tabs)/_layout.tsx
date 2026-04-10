import { Tabs } from 'expo-router'
import { View, Text, StyleSheet } from 'react-native'
import { COLORS } from '@/constants'
import { AppIcon, type AppIconName } from '@/components/AppIcon'

function TabIcon({ name, focused, label }: { name: AppIconName; focused: boolean; label: string }) {
  return (
    <View style={styles.iconWrap}>
      <AppIcon
        name={name}
        size={24}
        color={focused ? COLORS.primary : COLORS.labelQuaternary}
      />
      <Text style={[styles.label, focused && styles.labelActive]}>{label}</Text>
    </View>
  )
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name={focused ? 'search' : 'search-outline'} focused={focused} label="发现局" />
          ),
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name={focused ? 'chatbubbles' : 'chatbubbles-outline'} focused={focused} label="消息" />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name={focused ? 'person' : 'person-outline'} focused={focused} label="我的" />
          ),
        }}
      />
    </Tabs>
  )
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    height: 80,
    paddingBottom: 16,
    paddingTop: 8,
  },
  iconWrap: { alignItems: 'center', gap: 3 },
  label: { fontSize: 11, color: '#C7C7CC', fontWeight: '500' },
  labelActive: { color: COLORS.primary },
})
