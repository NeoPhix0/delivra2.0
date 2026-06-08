import { Stack } from "expo-router";
import { StatusBar, ActivityIndicator, View } from "react-native";
import { ThemeProvider, useTheme } from "@context/ThemeContext";
import { AuthProvider, useAuth } from "@context/AuthContext";
import "@i18n/index";
import { useEffect, useState } from "react";
import { REDIRECT_MAP } from "@services/navigation";

function RootLayoutNav() {
  const { colors, theme } = useTheme();
  const { isAuthenticated, user, loading } = useAuth();
  const [isChecking, setIsChecking] = useState(true);
  const [initialRoute, setInitialRoute] = useState("(auth)");

  useEffect(() => {
    const checkAuthentication = async () => {
      try {
        if (!loading) {
          if (isAuthenticated && user) {
            const route = REDIRECT_MAP[user.role] || REDIRECT_MAP.client;
            setInitialRoute(route.replace('/', ''));
          } else {
            setInitialRoute("(auth)");
          }
          setIsChecking(false);
        }
      } catch (error) {
        console.error("Error checking authentication:", error);
        setInitialRoute("(auth)");
        setIsChecking(false);
      }
    };

    checkAuthentication();
  }, [isAuthenticated, user, loading]);

  // Afficher un écran de chargement pendant la vérification
  if (isChecking) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary || "#1665FF"} />
      </View>
    );
  }

  return (
    <>
      <StatusBar
        barStyle={theme === "dark" ? "light-content" : "dark-content"}
        backgroundColor={colors.background}
      />
      <Stack
        screenOptions={{ headerShown: false }}
        initialRouteName={initialRoute}
      >
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="onboarding/index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="client" />
        <Stack.Screen name="driver" />
        <Stack.Screen name="admin" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RootLayoutNav />
      </AuthProvider>
    </ThemeProvider>
  );
}
