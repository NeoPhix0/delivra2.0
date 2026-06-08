import colors from "@constants/colors";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { driverService, deliveryService } from "@services/api";
import { SharedHeader } from "@components/shared/SharedHeader";

const steps = ["Pickup", "On the way", "Delivered"];

const statusToStep: Record<string, number> = {
  'accepted': 0,
  'picked_up': 1,
  'on_the_way': 1,
  'delivered': 2,
};

const stepToStatus: Record<number, string> = {
  0: 'picked_up',
  1: 'on_the_way',
  2: 'delivered',
};

export default function ActiveDeliveryScreen() {
  const params = useLocalSearchParams();
  const deliveryId = params.id as string;
  
  const [currentStep, setCurrentStep] = useState(0);
  const [delivery, setDelivery] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  const loadDelivery = useCallback(async () => {
    if (!deliveryId) return;
    
    try {
      setLoading(true);
      const data = await deliveryService.getDeliveryById(deliveryId);
      setDelivery(data);
      setCurrentStep(statusToStep[data.status] || 0);
    } catch (error: any) {
      console.error("Load delivery error:", error);
      Alert.alert("Error", "Failed to load delivery details");
    } finally {
      setLoading(false);
    }
  }, [deliveryId]);

  useEffect(() => {
    loadDelivery();
  }, [loadDelivery]);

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
  }, [fadeAnim, slideAnim]);

  const handleUpdateStatus = async () => {
    if (!deliveryId) return;
    
    if (currentStep < steps.length - 1) {
      try {
        setUpdating(true);
        const newStatus = stepToStatus[currentStep + 1];
        await driverService.updateDeliveryStatus(deliveryId, newStatus);
        
        setCurrentStep(currentStep + 1);
        Alert.alert(
          "Status Updated",
          `Order status changed to: ${steps[currentStep + 1]}`,
        );
        
        // Reload delivery data
        await loadDelivery();
      } catch (error: any) {
        console.error("Update status error:", error);
        Alert.alert("Error", "Failed to update delivery status");
      } finally {
        setUpdating(false);
      }
    } else {
      try {
        setUpdating(true);
        await driverService.updateDeliveryStatus(deliveryId, 'delivered');
        
        Alert.alert(
          "Delivery Complete",
          "Order has been delivered successfully!",
          [{ text: "OK", onPress: () => router.back() }],
        );
      } catch (error: any) {
        console.error("Complete delivery error:", error);
        Alert.alert("Error", "Failed to complete delivery");
      } finally {
        setUpdating(false);
      }
    }
  };

  const getStepStatus = (index: number) => {
    if (index < currentStep) return "completed";
    if (index === currentStep) return "current";
    return "pending";
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading delivery...</Text>
        </View>
      </View>
    );
  }

  if (!delivery) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
        <View style={styles.loadingContainer}>
          <Text style={styles.errorText}>No delivery found</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const deliveryData = {
    orderId: delivery.id || "DEL-2024-001234",
    pickup: delivery.pickup_address || "Café Central",
    pickupAddress: delivery.pickup_address || "123 Main Street, Algiers",
    pickupPhone: delivery.pickup_phone || "+213 5XX XX XX XX",
    delivery: delivery.delivery_address || "Downtown",
    deliveryAddress: delivery.delivery_address || "456 Oak Avenue, Algiers",
    deliveryPhone: delivery.delivery_phone || "+213 5XX XX XX XX",
    customer: delivery.client_name || "John Doe",
    amount: `${delivery.total_price || 1450} DA`,
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

      <ScrollView showsVerticalScrollIndicator={false}>
        <SharedHeader
          title="Active Delivery"
          showBackButton={true}
          onBackPress={() => router.back()}
        />

        <View style={styles.orderIdCard}>
          <Text style={styles.orderIdLabel}>Order ID</Text>
          <Text style={styles.orderIdValue}>{deliveryData.orderId}</Text>
        </View>

        <View style={styles.progressContainer}>
          {steps.map((step, index) => (
            <View key={step} style={styles.stepWrapper}>
              <View
                style={[
                  styles.stepCircle,
                  getStepStatus(index) === "completed" && styles.stepCompleted,
                  getStepStatus(index) === "current" && styles.stepCurrent,
                ]}
              >
                {getStepStatus(index) === "completed" ? (
                  <Feather name="check" size={14} color={colors.white} />
                ) : (
                  <Text
                    style={[
                      styles.stepNumber,
                      getStepStatus(index) === "current" && {
                        color: colors.white,
                      },
                    ]}
                  >
                    {index + 1}
                  </Text>
                )}
              </View>
              <Text
                style={[
                  styles.stepLabel,
                  getStepStatus(index) === "current" && {
                    color: colors.primary,
                    fontWeight: "bold",
                  },
                ]}
              >
                {step}
              </Text>
              {index < steps.length - 1 && (
                <View
                  style={[
                    styles.stepLine,
                    getStepStatus(index) === "completed" && {
                      backgroundColor: colors.success,
                    },
                  ]}
                />
              )}
            </View>
          ))}
        </View>

        <Animated.View
          style={[
            styles.locationCard,
            { transform: [{ translateX: slideAnim }] },
          ]}
        >
          <View style={styles.locationIconBg}>
            <MaterialCommunityIcons
              name="map-marker"
              size={22}
              color={colors.primary}
            />
          </View>
          <View style={styles.locationContent}>
            <Text style={styles.locationLabel}>Pickup Location</Text>
            <Text style={styles.locationName}>{deliveryData.pickup}</Text>
            <Text style={styles.locationAddress}>{deliveryData.pickupAddress}</Text>
            <TouchableOpacity
              style={[styles.callBtn, { backgroundColor: colors.success }]}
            >
              <Feather name="phone" size={14} color={colors.white} />
              <Text style={styles.callBtnText}>Call Pickup</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        <Animated.View
          style={[
            styles.locationCard,
            { transform: [{ translateX: slideAnim }] },
          ]}
        >
          <View style={[styles.locationIconBg, { backgroundColor: colors.warning + "20" }]}>
            <MaterialCommunityIcons
              name="home-map-marker"
              size={22}
              color={colors.secondary}
            />
          </View>
          <View style={styles.locationContent}>
            <Text style={styles.locationLabel}>Delivery Location</Text>
            <Text style={styles.locationName}>{deliveryData.delivery}</Text>
            <Text style={styles.locationAddress}>
              {deliveryData.deliveryAddress}
            </Text>
            <TouchableOpacity
              style={[styles.callBtn, { backgroundColor: colors.success }]}
            >
              <Feather name="phone" size={14} color={colors.white} />
              <Text style={styles.callBtnText}>Call Delivery</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        <Animated.View
          style={[
            styles.locationCard,
            { transform: [{ translateX: slideAnim }] },
          ]}
        >
          <View style={[styles.locationIconBg, { backgroundColor: colors.primarySoft }]}>
            <Feather name="user" size={22} color={colors.primary} />
          </View>
          <View style={styles.locationContent}>
            <Text style={styles.locationLabel}>Customer</Text>
            <Text style={styles.locationName}>{deliveryData.customer}</Text>
            <Text style={styles.locationAddress}>
              Amount: {deliveryData.amount}
            </Text>
            <TouchableOpacity
              style={[styles.callBtn, { backgroundColor: colors.success }]}
            >
              <Feather name="phone" size={14} color={colors.white} />
              <Text style={styles.callBtnText}>Call Customer</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        <TouchableOpacity 
          style={styles.updateBtn} 
          onPress={handleUpdateStatus}
          disabled={updating}
        >
          <LinearGradient
            colors={[colors.secondary, colors.secondaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.updateBtnGradient}
          >
            {updating ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <>
                <Text style={styles.updateBtnText}>
                  {currentStep === steps.length - 1
                    ? "Complete Delivery"
                    : `Mark as ${steps[currentStep + 1]}`}
                </Text>
                <Feather name="arrow-right" size={18} color={colors.white} />
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748B',
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    marginBottom: 16,
  },
  orderIdCard: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: "center",
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  orderIdLabel: { fontSize: 12, color: colors.grayLight, marginBottom: 4 },
  orderIdValue: { fontSize: 18, fontWeight: "bold", color: colors.secondary },
  progressContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginVertical: 16,
  },
  stepWrapper: { flex: 1, alignItems: "center" },
  stepCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  stepCompleted: { backgroundColor: colors.success },
  stepCurrent: {
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.primaryLight,
  },
  stepNumber: { fontSize: 14, fontWeight: "bold", color: colors.grayLight },
  stepLabel: { fontSize: 11, color: colors.grayLight, textAlign: "center" },
  stepLine: {
    position: "absolute",
    top: 18,
    left: "50%",
    width: "100%",
    height: 2,
    backgroundColor: colors.border,
  },
  locationCard: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.white,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  locationIconBg: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  locationContent: { flex: 1 },
  locationLabel: { fontSize: 11, color: colors.grayLight, marginBottom: 2 },
  locationName: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.black,
    marginBottom: 2,
  },
  locationAddress: { fontSize: 12, color: colors.grayLight, marginBottom: 12 },
  callBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  callBtnText: { color: colors.white, fontSize: 12, fontWeight: "500" },
  updateBtn: {
    marginHorizontal: 16,
    marginVertical: 16,
    borderRadius: 40,
    overflow: "hidden",
  },
  updateBtnGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    gap: 8,
  },
  updateBtnText: { color: colors.white, fontSize: 16, fontWeight: "bold" },
  backButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  backButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "600",
  },
});
