import colors from "@constants/colors";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Alert,
  Animated,
  FlatList,
  ListRenderItemInfo,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SharedHeader } from "@components/shared/SharedHeader";

interface IncomingRequest {
  id: string;
  pickup: string;
  pickupAddress: string;
  delivery: string;
  deliveryAddress: string;
  distance: string;
  price: string;
  time: string;
  customer: string;
  customerPhone: string;
}

// TODO: connect to API when endpoint is available
const requests: IncomingRequest[] = [
  {
    id: "1",
    pickup: "Café Central",
    pickupAddress: "123 Main St, Algiers",
    delivery: "Downtown",
    deliveryAddress: "456 Oak Ave, Algiers",
    distance: "2.3 km",
    price: "1,450 DA",
    time: "5 min ago",
    customer: "John Doe",
    customerPhone: "+213 5XX XX XX XX",
  },
  {
    id: "2",
    pickup: "Mall Center",
    pickupAddress: "789 Shopping Mall, Algiers",
    delivery: "North Side",
    deliveryAddress: "321 Pine St, Algiers",
    distance: "3.1 km",
    price: "1,890 DA",
    time: "12 min ago",
    customer: "Sara Smith",
    customerPhone: "+213 5XX XX XX XX",
  },
  {
    id: "3",
    pickup: "Pharmacy",
    pickupAddress: "456 Health Ave, Algiers",
    delivery: "West End",
    deliveryAddress: "789 Wellness Rd, Algiers",
    distance: "1.8 km",
    price: "990 DA",
    time: "20 min ago",
    customer: "Mike Johnson",
    customerPhone: "+213 5XX XX XX XX",
  },
];

export default function IncomingRequestsScreen() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleAccept = (item: any) => {
    Alert.alert(
      "Accept Request",
      `Accept delivery from ${item.pickup} to ${item.delivery}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Accept",
          onPress: () => {
            Alert.alert("Success", "Request accepted!");
            router.push("/driver/active-delivery");
          },
        },
      ],
    );
  };

  const handleReject = (item: any) => {
    Alert.alert("Reject Request", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reject",
        onPress: () => Alert.alert("Rejected", "Request rejected"),
      },
    ]);
  };

  const renderRequestCard = ({ item, index }: ListRenderItemInfo<IncomingRequest>) => (
    <Animated.View
      style={[
        styles.card,
        {
          opacity: fadeAnim,
          transform: [
            {
              translateY: Animated.multiply(
                slideAnim,
                new Animated.Value(index * 0.1),
              ),
            },
          ],
        },
      ]}
    >
      {/* Header de la carte */}
      <View style={styles.cardHeader}>
        <View style={styles.distanceContainer}>
          <View style={styles.distanceBadge}>
            <Feather name="map-pin" size={12} color={colors.primary} />
            <Text style={[styles.distanceText, { color: colors.primary }]}>
              {item.distance}
            </Text>
          </View>
        </View>
        <View style={styles.timeContainer}>
          <MaterialCommunityIcons
            name="clock-outline"
            size={14}
            color={colors.grayLight}
          />
          <Text style={[styles.timeText, { color: colors.grayLight }]}>
            {item.time}
          </Text>
        </View>
      </View>

      {/* Route: Pickup → Delivery */}
      <View style={styles.routeContainer}>
        <View style={styles.routePoint}>
          <View style={[styles.routeDot, { backgroundColor: colors.success }]} />
          <View style={styles.routeContent}>
            <Text style={[styles.routeLabel, { color: colors.textSecondary }]}>
              Pickup
            </Text>
            <Text style={[styles.routeName, { color: colors.text }]}>
              {item.pickup}
            </Text>
            <Text style={[styles.routeAddress, { color: colors.grayLight }]}>
              {item.pickupAddress}
            </Text>
          </View>
        </View>

        <View style={styles.routeLineContainer}>
          <View style={styles.routeLine} />
        </View>

        <View style={styles.routePoint}>
          <View style={[styles.routeDot, { backgroundColor: colors.secondary }]} />
          <View style={styles.routeContent}>
            <Text style={[styles.routeLabel, { color: colors.textSecondary }]}>
              Delivery
            </Text>
            <Text style={[styles.routeName, { color: colors.text }]}>
              {item.delivery}
            </Text>
            <Text style={[styles.routeAddress, { color: colors.grayLight }]}>
              {item.deliveryAddress}
            </Text>
          </View>
        </View>
      </View>

      {/* Prix */}
      <View style={styles.priceContainer}>
        <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>
          Estimated Price
        </Text>
        <Text style={[styles.priceValue, { color: colors.secondary }]}>
          {item.price}
        </Text>
      </View>

      {/* Client */}
      <View style={[styles.customerContainer, { borderTopColor: colors.graySoft }]}>
        <View style={styles.customerDetail}>
          <View style={[styles.customerIcon, { backgroundColor: colors.primarySoft }]}>
            <Feather name="user" size={12} color={colors.primary} />
          </View>
          <Text style={[styles.customerText, { color: colors.textSecondary }]}>
            {item.customer}
          </Text>
        </View>
        <View style={styles.customerDetail}>
          <View style={[styles.customerIcon, { backgroundColor: colors.warning + "20" }]}>
            <Feather name="phone" size={12} color={colors.warning} />
          </View>
          <Text style={[styles.customerText, { color: colors.textSecondary }]}>
            {item.customerPhone}
          </Text>
        </View>
      </View>

      {/* Boutons */}
      <View style={styles.buttonsContainer}>
        <TouchableOpacity
          style={[styles.rejectButton, { borderColor: colors.error }]}
          onPress={() => handleReject(item)}
        >
          <Feather name="x" size={18} color={colors.error} />
          <Text style={[styles.rejectButtonText, { color: colors.error }]}>
            Reject
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.acceptButton, { backgroundColor: colors.secondary }]}
          onPress={() => handleAccept(item)}
        >
          <Feather name="check" size={18} color={colors.white} />
          <Text style={[styles.acceptButtonText, { color: colors.white }]}>
            Accept
          </Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

      <SharedHeader title="Requests" />

      <FlatList
        data={requests}
        renderItem={renderRequestCard}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  listContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 30,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 14,
    marginBottom: 10,
  },
  distanceContainer: {
    flexDirection: "row",
  },
  distanceBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
  },
  distanceText: {
    fontSize: 12,
    fontWeight: "500",
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  timeText: {
    fontSize: 11,
  },
  routeContainer: {
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  routePoint: {
    flexDirection: "row",
    marginBottom: 6,
  },
  routeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
    marginTop: 4,
  },
  routeContent: {
    flex: 1,
  },
  routeLabel: {
    fontSize: 10,
    marginBottom: 2,
  },
  routeName: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  routeAddress: {
    fontSize: 11,
  },
  routeLineContainer: {
    marginLeft: 4,
    marginVertical: 2,
  },
  routeLine: {
    width: 2,
    height: 16,
    backgroundColor: colors.graySoft,
    borderRadius: 1,
  },
  priceContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  priceLabel: {
    fontSize: 12,
  },
  priceValue: {
    fontSize: 18,
    fontWeight: "bold",
  },
  customerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    marginBottom: 14,
  },
  customerDetail: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  customerIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  customerText: {
    fontSize: 12,
  },
  buttonsContainer: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  rejectButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 30,
    borderWidth: 1,
  },
  rejectButtonText: {
    fontSize: 14,
    fontWeight: "500",
  },
  acceptButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 30,
  },
  acceptButtonText: {
    fontSize: 14,
    fontWeight: "bold",
  },
});