import colors from "@constants/colors";
import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function OrderDetailsScreen() {
  const { id } = useLocalSearchParams();

  const order = {
    orderId: id || "#DEL-001",
    date: "2024-04-20",
    time: "2:30 PM",
    status: "completed",
    pickup: "Café Central",
    pickupAddress: "123 Main Street, Algiers",
    pickupPhone: "+213 5XX XX XX XX",
    delivery: "Downtown",
    deliveryAddress: "456 Oak Avenue, Algiers",
    deliveryPhone: "+213 5XX XX XX XX",
    customer: "John Doe",
    customerPhone: "+213 5XX XX XX XX",
    amount: "1,450 DA",
    distance: "2.3 km",
    duration: "15 min",
    rating: 5,
    review: "Great driver! Very professional and on time.",
  };

  const handleCall = (phone: string, name: string) => {
    Alert.alert("Call", `Calling ${name} at ${phone}`);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.primary }]}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Feather name="arrow-left" size={24} color={colors.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Order Details</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Order ID Card */}
        <View style={styles.orderIdCard}>
          <Text style={styles.orderIdLabel}>Order ID</Text>
          <Text style={styles.orderIdValue}>{order.orderId}</Text>
          <Text style={styles.orderDate}>
            {order.date} • {order.time}
          </Text>
        </View>

        {/* Status Card */}
        <View style={styles.statusCard}>
          <Text style={styles.statusLabel}>Status</Text>
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>Completed</Text>
          </View>
        </View>

        {/* Pickup Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📍 Pickup Location</Text>
          <Text style={styles.cardLocation}>{order.pickup}</Text>
          <Text style={styles.cardAddress}>{order.pickupAddress}</Text>
          <TouchableOpacity
            style={styles.callButton}
            onPress={() => handleCall(order.pickupPhone, "Pickup")}
          >
            <Feather name="phone" size={14} color={colors.white} />
            <Text style={styles.callButtonText}> Call Pickup</Text>
          </TouchableOpacity>
        </View>

        {/* Delivery Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🏠 Delivery Location</Text>
          <Text style={styles.cardLocation}>{order.delivery}</Text>
          <Text style={styles.cardAddress}>{order.deliveryAddress}</Text>
          <TouchableOpacity
            style={styles.callButton}
            onPress={() => handleCall(order.deliveryPhone, "Delivery")}
          >
            <Feather name="phone" size={14} color={colors.white} />
            <Text style={styles.callButtonText}> Call Delivery</Text>
          </TouchableOpacity>
        </View>

        {/* Customer Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>👤 Customer Information</Text>
          <Text style={styles.cardLocation}>{order.customer}</Text>
          <Text style={styles.cardAddress}>{order.customerPhone}</Text>
          <TouchableOpacity
            style={styles.callButton}
            onPress={() => handleCall(order.customerPhone, order.customer)}
          >
            <Feather name="phone" size={14} color={colors.white} />
            <Text style={styles.callButtonText}> Call Customer</Text>
          </TouchableOpacity>
        </View>

        {/* Trip Details Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🚗 Trip Details</Text>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Distance:</Text>
            <Text style={styles.detailValue}>{order.distance}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Duration:</Text>
            <Text style={styles.detailValue}>{order.duration}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Amount:</Text>
            <Text style={styles.detailValue}>{order.amount}</Text>
          </View>
        </View>

        {/* Rating Card */}
        {order.rating && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>⭐ Customer Feedback</Text>
            <View style={styles.ratingRow}>
              <Text style={styles.ratingStars}>⭐ {order.rating}/5</Text>
            </View>
            <Text style={styles.reviewText}>{order.review}</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 15,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.white,
  },
  orderIdCard: {
    backgroundColor: colors.white,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 12,
    padding: 16,
    borderRadius: 20,
    alignItems: "center",
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  orderIdLabel: {
    fontSize: 12,
    color: colors.grayLight,
    marginBottom: 4,
  },
  orderIdValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.secondary,
  },
  orderDate: {
    fontSize: 11,
    color: colors.grayLight,
    marginTop: 8,
  },
  statusCard: {
    backgroundColor: colors.white,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    borderRadius: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  statusLabel: {
    fontSize: 14,
    color: colors.grayLight,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: colors.success + "20",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.success,
  },
  card: {
    backgroundColor: colors.white,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    borderRadius: 20,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.black,
    marginBottom: 12,
  },
  cardLocation: {
    fontSize: 15,
    fontWeight: "500",
    color: colors.black,
    marginBottom: 4,
  },
  cardAddress: {
    fontSize: 12,
    color: colors.grayLight,
    marginBottom: 12,
  },
  callButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.success,
  },
  callButtonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "500",
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 13,
    color: colors.grayLight,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.black,
  },
  ratingRow: {
    marginBottom: 8,
  },
  ratingStars: {
    fontSize: 14,
    color: colors.warning,
    fontWeight: "bold",
  },
  reviewText: {
    fontSize: 13,
    color: colors.black,
    lineHeight: 18,
    fontStyle: "italic",
  },
});
