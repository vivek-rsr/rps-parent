import PremiumTabBar, { TABS } from "@/components/navigation/PremiumTabBar";
import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <PremiumTabBar {...props} />}
    >
      {/* Same 4 screens, same names — no routing/logic change */}
      <Tabs.Screen name="home" options={{ title: "Home" }} />
      <Tabs.Screen name="academics" options={{ title: "Academics" }} />
      <Tabs.Screen name="fees" options={{ title: "Fees" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}