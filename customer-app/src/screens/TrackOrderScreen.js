import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';
import { orderService } from '../services/services';

const TrackOrderScreen = ({ route, navigation }) => {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrderDetail();
    const interval = setInterval(fetchOrderDetail, 5000);
    return () => clearInterval(interval);
  }, [orderId]);

  const fetchOrderDetail = async () => {
    try {
      const data = await orderService.getOrderById(orderId);
      setOrder(data);
      if (data.driver_location) {
        setDriverLocation({
          latitude: data.driver_location.latitude,
          longitude: data.driver_location.longitude,
        });
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getInitialRegion = () => {
    if (order?.delivery_lat && order?.delivery_lng) {
      return {
        latitude: order.delivery_lat,
        longitude: order.delivery_lng,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };
    }
    return {
      latitude: 10.7769,
      longitude: 106.7009,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    };
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Đang tải...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView style={styles.map} initialRegion={getInitialRegion()}>
        {order?.delivery_lat && order?.delivery_lng && (
          <Marker
            coordinate={{
              latitude: order.delivery_lat,
              longitude: order.delivery_lng,
            }}
            title="Điểm giao"
            description={order.delivery_address}
            pinColor={COLORS.success}
          />
        )}
        {driverLocation && (
          <Marker
            coordinate={driverLocation}
            title="Tài xế"
            description={order?.driver_name}
            pinColor={COLORS.primary}
          />
        )}
      </MapView>

      <View style={styles.infoOverlay}>
        <Text style={styles.orderId}>Đơn hàng #{order?.id}</Text>
        <Text style={styles.status}>
          {order?.status === 'pending' && '⏳ Chờ tài xế'}
          {order?.status === 'accepted' && '✅ Tài xế đã nhận đơn'}
          {order?.status === 'picked_up' && '📦 Tài xế đã lấy hàng'}
          {order?.status === 'in_transit' && '🚗 Đang giao hàng'}
          {order?.status === 'completed' && '✅ Hoàn thành'}
        </Text>
        {order?.driver_name && (
          <Text style={styles.driver}>🚗 Tài xế: {order.driver_name}</Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  map: {
    flex: 1,
  },
  infoOverlay: {
    position: 'absolute',
    bottom: SPACING.lg,
    left: SPACING.md,
    right: SPACING.md,
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  orderId: {
    fontSize: FONT_SIZES.h3,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  status: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  driver: {
    fontSize: FONT_SIZES.bodySmall,
    color: COLORS.primary,
    marginTop: SPACING.xs,
  },
});

export default TrackOrderScreen;
