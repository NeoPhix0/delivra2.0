import colors from "@constants/colors";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
    Alert,
    Image,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SharedHeader } from "@components/shared/SharedHeader";


export default function DriverProfileScreen() {
  const params = useLocalSearchParams();

  // معلومات السائق من الـ params
  const driver = {
    id: params.id || "1",
    name: params.name || "Ahmed Khelifi",
    email: params.email || "ahmed@delivra.com",
    phone: params.phone || "+213 5XX XX XX XX",
    rating: parseFloat(params.rating as string) || 4.8,
    pricePerKm: parseFloat(params.pricePerKm as string) || 2.5,
    totalDeliveries: params.totalDeliveries || "2,350",
    experience: params.experience || "3 years",
    vehicle: params.vehicle || "Motorcycle",
    vehiclePlate: params.vehiclePlate || "ABC-123",
    vehicleColor: params.vehicleColor || "Red",
    zone: params.zone || "Downtown, North Side",
    languages: params.languages || "Arabic, English, French",
    joinDate: params.joinDate || "January 2022",
    about:
      params.about ||
      "Professional driver with 3 years of experience. Committed to fast and safe deliveries. Always on time and careful with packages.",
    image:
      (params.image as string) ||
      "https://randomuser.me/api/portraits/men/1.jpg",
    verified: true,
  };

  const handleCall = () => {
    Alert.alert("Call Driver", `Calling ${driver.name} at ${driver.phone}`);
  };

  const handleMessage = () => {
    Alert.alert("Message", `Send a message to ${driver.name}`);
  };

  const handleViewReviews = () => {
    Alert.alert("Info", "Reviews page coming soon!");
  };
  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={colors.primaryDark}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        <SharedHeader
          title="Driver Profile"
          showBackButton={true}
          onBackPress={() => router.back()}
        />

        {/* Driver Avatar & Name */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            <Image source={{ uri: driver.image }} style={styles.avatarImage} />
            {driver.verified && (
              <View style={styles.verifiedBadge}>
                <Feather name="check" size={12} color={colors.white} />
              </View>
            )}
          </View>
          <Text style={styles.driverName}>{driver.name}</Text>
          <View style={styles.ratingContainer}>
            <Feather name="star" size={16} color={colors.warning} />
            <Text style={styles.ratingText}>{driver.rating}</Text>
            <Text style={styles.reviewLink} onPress={handleViewReviews}>
              ({Math.floor(Math.random() * 200) + 50} reviews)
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.callBtn]}
            onPress={handleCall}
          >
            <Feather name="phone" size={20} color={colors.white} />
            <Text style={styles.actionBtnText}>Call</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.messageBtn]}
            onPress={handleMessage}
          >
            <Feather name="message-circle" size={20} color={colors.white} />
            <Text style={styles.actionBtnText}>Message</Text>
          </TouchableOpacity>
        </View>

        {/* Info Cards */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>📋 Personal Information</Text>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Feather name="user" size={18} color={colors.primary} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Full Name</Text>
                <Text style={styles.infoValue}>{driver.name}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Feather name="mail" size={18} color={colors.primary} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{driver.email}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Feather name="phone" size={18} color={colors.primary} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Phone</Text>
                <Text style={styles.infoValue}>{driver.phone}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Feather name="calendar" size={18} color={colors.primary} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Member Since</Text>
                <Text style={styles.infoValue}>{driver.joinDate}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>🚗 Vehicle Information</Text>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Feather name="truck" size={18} color={colors.primary} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Vehicle Type</Text>
                <Text style={styles.infoValue}>{driver.vehicle}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Feather name="hash" size={18} color={colors.primary} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>License Plate</Text>
                <Text style={styles.infoValue}>{driver.vehiclePlate}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Feather name="droplet" size={18} color={colors.primary} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Vehicle Color</Text>
                <Text style={styles.infoValue}>{driver.vehicleColor}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>📊 Statistics</Text>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <LinearGradient
                colors={[colors.primarySoft, colors.white]}
                style={styles.statCardGradient}
              >
                <Feather name="truck" size={24} color={colors.primary} />
                <Text style={styles.statValue}>{driver.totalDeliveries}</Text>
                <Text style={styles.statLabel}>Deliveries</Text>
              </LinearGradient>
            </View>
            <View style={styles.statCard}>
              <LinearGradient
                colors={[colors.secondarySoft, colors.white]}
                style={styles.statCardGradient}
              >
                <Feather name="star" size={24} color={colors.secondary} />
                <Text style={styles.statValue}>{driver.rating}</Text>
                <Text style={styles.statLabel}>Rating</Text>
              </LinearGradient>
            </View>
            <View style={styles.statCard}>
              <LinearGradient
                colors={[colors.success + "15", colors.white]}
                style={styles.statCardGradient}
              >
                <Feather name="award" size={24} color={colors.success} />
                <Text style={styles.statValue}>{driver.experience}</Text>
                <Text style={styles.statLabel}>Experience</Text>
              </LinearGradient>
            </View>
          </View>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>📍 Working Zone</Text>

          <View style={styles.infoCard}>
            <View style={styles.zoneContainer}>
              <Feather name="map-pin" size={18} color={colors.primary} />
              <Text style={styles.zoneText}>{driver.zone}</Text>
            </View>
            <View style={styles.zoneContainer}>
              <Feather name="globe" size={18} color={colors.primary} />
              <Text style={styles.zoneText}>Languages: {driver.languages}</Text>
            </View>
          </View>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>📝 About</Text>

          <View style={styles.infoCard}>
            <Text style={styles.aboutText}>{driver.about}</Text>
          </View>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  avatarSection: {
    alignItems: "center",
    marginTop: -30,
    marginBottom: 20,
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 12,
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: colors.white,
    backgroundColor: colors.white,
  },
  verifiedBadge: {
    position: "absolute",
    bottom: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.success,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.white,
  },
  driverName: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.black,
    marginBottom: 6,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  ratingText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.warning,
  },
  reviewLink: {
    fontSize: 13,
    color: colors.gray,
  },

  // Action Buttons
  actionButtons: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 24,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 30,
    gap: 8,
  },
  callBtn: {
    backgroundColor: colors.success,
  },
  messageBtn: {
    backgroundColor: colors.primary,
  },
  actionBtnText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "600",
  },

  // Info Sections
  infoSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.black,
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 16,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    color: colors.gray,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: "500",
    color: colors.black,
  },
  divider: {
    height: 1,
    backgroundColor: colors.graySoft,
    marginVertical: 14,
  },

  // Stats Grid
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 20,
    overflow: "hidden",
  },
  statCardGradient: {
    alignItems: "center",
    paddingVertical: 14,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.black,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 10,
    color: colors.gray,
    marginTop: 4,
  },

  // Zone
  zoneContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  zoneText: {
    fontSize: 14,
    color: colors.black,
    flex: 1,
  },

  // About
  aboutText: {
    fontSize: 14,
    color: colors.gray,
    lineHeight: 20,
  },

  bottomPadding: {
    height: 30,
  },
});
