import colors from "@constants/colors";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Alert,
  Animated,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SharedHeader } from "@components/shared/SharedHeader";


export default function OrderConfirmationScreen() {
  const params = useLocalSearchParams();
  const driverName = (params.driverName as string) || "Ahmed Khelifi";
  const driverRating = parseFloat(params.driverRating as string) || 4.8;
  const driverPrice = parseFloat(params.driverPrice as string) || 2.5;
  const driverImage =
    (params.driverImage as string) ||
    "https://randomuser.me/api/portraits/men/1.jpg";

  const orderDetails = {
    pickup: "123 Main Street, Algiers",
    delivery: "456 Oak Avenue, Algiers",
    category: "Documents",
    weight: "2.5 kg",
    driver: driverName,
    driverRating: driverRating,
    pricePerKm: driverPrice,
    distance: 3.2,
    baseFare: 3.0,
    totalPrice: 8.0,
  };

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const headerSlide = useRef(new Animated.Value(-20)).current;
  const orbAnim1 = useRef(new Animated.Value(0)).current;
  const orbAnim2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(80, [
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.spring(headerSlide, {
          toValue: 0,
          friction: 7,
          tension: 50,
          useNativeDriver: true,
        }),
      ]),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 45,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(orbAnim1, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(orbAnim1, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(orbAnim2, {
          toValue: 1,
          duration: 2500,
          useNativeDriver: true,
        }),
        Animated.timing(orbAnim2, {
          toValue: 0,
          duration: 2500,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  const handleConfirm = () => {
    Alert.alert("Success!", "Your order has been confirmed", [
      {
        text: "Track Order",
        onPress: () => router.push("/client/order-tracking"),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={colors.primaryDark}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        <SharedHeader
          title="Order Summary"
          subtitle="Review your delivery details"
          showBackButton={true}
          onBackPress={() => router.back()}
        />

        {/* Success Card */}
        <Animated.View
          style={[
            styles.successCard,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <LinearGradient
            colors={[colors.success, colors.success + "CC"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.successGradient}
          >
            <View style={styles.successCircle}>
              <Feather name="check" size={40} color={colors.white} />
            </View>
            <Text style={styles.successText}>Order Ready!</Text>
            <Text style={styles.successSubtext}>
              Your delivery has been confirmed
            </Text>
          </LinearGradient>
        </Animated.View>

        {/* Driver Info Card */}
        <Animated.View
          style={[
            styles.card,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <LinearGradient
            colors={[colors.primarySoft, colors.white]}
            style={styles.cardGradient}
          >
            <Text style={styles.cardTitle}>Selected Driver</Text>
            <View style={styles.driverRow}>
              <View style={styles.avatarRing}>
                <Image
                  source={{ uri: driverImage }}
                  style={styles.driverAvatarImage}
                />
                <View style={[styles.onlineDot, styles.onlineDotGreen]} />
              </View>
              <View style={styles.driverInfo}>
                <Text style={styles.driverName}>{orderDetails.driver}</Text>
                <View style={styles.ratingRow}>
                  <Feather name="star" size={13} color={colors.warning} />
                  <Text style={styles.ratingText}>
                    {orderDetails.driverRating}
                  </Text>
                </View>
              </View>
              <Text style={styles.driverPrice}>
                ${orderDetails.pricePerKm}/km
              </Text>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Order Details Card */}
        <Animated.View
          style={[
            styles.card,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <Text style={styles.cardTitle}>Order Details</Text>

          <View style={styles.detailsRow}>
            <Text style={styles.detailsLabel}>Category</Text>
            <Text style={styles.detailsValue}>{orderDetails.category}</Text>
          </View>
          <View style={styles.detailsRow}>
            <Text style={styles.detailsLabel}>Weight</Text>
            <Text style={styles.detailsValue}>{orderDetails.weight}</Text>
          </View>
          <View style={styles.detailsRow}>
            <Text style={styles.detailsLabel}>Distance</Text>
            <Text style={styles.detailsValue}>{orderDetails.distance} km</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.locationRow}>
            <View
              style={[
                styles.locationIcon,
                { backgroundColor: colors.primarySoft },
              ]}
            >
              <Feather name="map-pin" size={14} color={colors.primary} />
            </View>
            <View style={styles.locationTextContainer}>
              <Text style={styles.locationLabel}>Pickup</Text>
              <Text style={styles.locationValue}>{orderDetails.pickup}</Text>
            </View>
          </View>

          <View style={styles.arrowIcon}>
            <Feather name="arrow-down" size={16} color={colors.grayLight} />
          </View>

          <View style={styles.locationRow}>
            <View
              style={[
                styles.locationIcon,
                { backgroundColor: colors.secondarySoft },
              ]}
            >
              <Feather name="home" size={14} color={colors.secondary} />
            </View>
            <View style={styles.locationTextContainer}>
              <Text style={styles.locationLabel}>Delivery</Text>
              <Text style={styles.locationValue}>{orderDetails.delivery}</Text>
            </View>
          </View>
        </Animated.View>

        {/* Price Summary Card */}
        <Animated.View
          style={[
            styles.card,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <Text style={styles.cardTitle}>Price Summary</Text>

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Base fare</Text>
            <Text style={styles.priceValue}>
              ${orderDetails.baseFare.toFixed(2)}
            </Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>
              Per km ({orderDetails.distance}km)
            </Text>
            <Text style={styles.priceValue}>
              ${(orderDetails.pricePerKm * orderDetails.distance).toFixed(2)}
            </Text>
          </View>

          <View style={styles.totalDivider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>
              ${orderDetails.totalPrice.toFixed(2)}
            </Text>
          </View>
        </Animated.View>

        {/* Confirm Button */}
        <Animated.View
          style={[
            styles.buttonWrapper,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <TouchableOpacity onPress={handleConfirm} activeOpacity={0.85}>
            <LinearGradient
              colors={[colors.secondary, colors.secondaryDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.confirmButton}
            >
              <Feather name="check-circle" size={18} color={colors.white} />
              <Text style={styles.confirmButtonText}>Confirm Order</Text>
              <Feather name="arrow-right" size={18} color={colors.white} />
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  successCard: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 16,
    borderRadius: 24,
    overflow: "hidden",
  },
  successGradient: {
    padding: 20,
    alignItems: "center",
  },
  successCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.white + "40",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  successText: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.white,
    marginBottom: 4,
  },
  successSubtext: {
    fontSize: 12,
    color: colors.white + "CC",
  },

  // Cards
  card: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.white,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 4,
  },
  cardGradient: {
    padding: 0,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.black,
    marginBottom: 16,
  },

  // Driver Row
  driverRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarRing: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    position: "relative",
  },
  driverAvatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    resizeMode: "cover",
  },
  onlineDot: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.white,
  },
  onlineDotGreen: {
    backgroundColor: colors.success,
  },
  driverInfo: {
    flex: 1,
  },
  driverName: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.black,
    marginBottom: 4,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    color: colors.warning,
    fontWeight: "600",
  },
  driverPrice: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.secondary,
  },

  // Details
  detailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  detailsLabel: {
    fontSize: 13,
    color: colors.gray,
  },
  detailsValue: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.black,
  },
  divider: {
    height: 1,
    backgroundColor: colors.graySoft,
    marginVertical: 14,
  },

  // Location
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  locationIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  locationTextContainer: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 11,
    color: colors.gray,
    marginBottom: 2,
  },
  locationValue: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.black,
  },
  arrowIcon: {
    alignItems: "center",
    marginVertical: 6,
    marginLeft: 18,
  },

  // Price
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  priceLabel: {
    fontSize: 13,
    color: colors.gray,
  },
  priceValue: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.black,
  },
  totalDivider: {
    height: 1,
    backgroundColor: colors.graySoft,
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.black,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.secondary,
  },

  // Confirm Button
  buttonWrapper: {
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 30,
  },
  confirmButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 40,
    gap: 10,
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 5,
  },
  confirmButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "bold",
  },
});
