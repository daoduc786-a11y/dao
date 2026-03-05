import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Linking } from 'react-native';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';
import Button from '../components/Button';
import { orderService } from '../services/services';
import getStatusSteps from '../utils/helpers';

const OrderDetailScreen = ({ route, navigation }) => {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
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
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải thông tin đơn hàng');
    } finally {
      setLoading(false);
    }
  };

  const handleStartPickup = async () => {
    try {
      await orderService.startPickup(orderId);
      Alert.alert('Thành công', 'Bạn đã lấy hàng', [
        { text: 'OK', onPress: fetchOrderDetail }
      ]);
    } catch (error) {
      Alert.alert('Lỗi', error.response?.data?.error || 'Không thể cập nhật');
    }
  };

  const handleCompleteDelivery = async () => {
    Alert.alert(
      'Xác nhận',
      'Xác nhận đã giao hàng thành công?',
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Xác nhận', onPress: async () => {
          try {
            await orderService.completeDelivery(orderId);
            Alert.alert('Thành công', 'Đơn hàng đã hoàn thành!', [
              { text: 'OK', onPress: () => navigation.goBack() }
            ]);
          } catch (error) {
            Alert.alert('Lỗi', error.response?.data?.error || 'Không thể cập nhật');
          }
        }}
      ]
    );
  };

  const handleCallCustomer = () => {
    if (order?.customer_phone) {
      Linking.openURL(`tel:${order.customer_phone}`);
    }
  };

  const handleNavigate = () => {
    if (order?.delivery_lat && order?.delivery_lng) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${order.delivery_lat},${order.delivery_lng}`;
      Linking.openURL(url);
    } else {
      const address = encodeURIComponent(order?.delivery_address || '');
      const url = `https://www.google.com/maps/search/?api=1&query=${address}`;
      Linking.openURL(url);
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return 'Chờ nhận';
      case 'accepted': return 'Đã nhận đơn';
      case 'picked_up': return 'Đã lấy hàng';
      case 'in_transit': return 'Đang giao';
      case 'completed': return 'Hoàn thành';
      default: return status;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Đang tải...</Text>
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Không tìm thấy đơn hàng</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.statusCard}>
        <Text style={styles.orderId}>Đơn hàng #{order.id}</Text>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{getStatusText(order.status)}</Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>Thông tin khách hàng</Text>
        <Text style={styles.infoText}>👤 {order.customer_name}</Text>
        <Text style={styles.infoText}>📞 {order.customer_phone}</Text>
        <View style={styles.buttonRow}>
          <Button
            title="📞 Gọi"
            onPress={handleCallCustomer}
            variant="outline"
            style={styles.halfButton}
          />
          <Button
            title="🗺️ Chỉ đường"
            onPress={handleNavigate}
            style={styles.halfButton}
          />
        </View>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>Địa chỉ giao hàng</Text>
        <Text style={styles.addressText}>📍 {order.delivery_address}</Text>
        {order.notes && <Text style={styles.infoText}>📝 {order.notes}</Text>}
      </View>

      {order.items && order.items.length > 0 && (
        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Danh sách sản phẩm</Text>
          {order.items.map((item, index) => (
            <View key={index} style={styles.itemRow}>
              <Text style={styles.itemName}>
                {item.quantity}x {item.product_name}
              </Text>
              <Text style={styles.itemPrice}>
                {(item.quantity * item.price).toLocaleString('vi-VN')} đ
              </Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tổng cộng:</Text>
            <Text style={styles.totalAmount}>
              {order.total_amount.toLocaleString('vi-VN')} đ
            </Text>
          </View>
        </View>
      )}

      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>Thông tin đơn hàng</Text>
        <Text style={styles.infoText}>Ngày tạo: {formatDate(order.created_at)}</Text>
      </View>

      {order.status === 'accepted' && (
        <Button title="📦 Đã lấy hàng" onPress={handleStartPickup} />
      )}

      {(order.status === 'picked_up' || order.status === 'in_transit') && (
        <Button title="✅ Hoàn thành giao hàng" onPress={handleCompleteDelivery} variant="success" />
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.md,
  },
  orderId: {
    fontSize: FONT_SIZES.h3,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  statusBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
  },
  statusText: {
    color: COLORS.surface,
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  infoText: {
    fontSize: FONT_SIZES.bodySmall,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  addressText: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  halfButton: {
    flex: 1,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  itemName: {
    fontSize: FONT_SIZES.bodySmall,
    color: COLORS.textPrimary,
    flex: 1,
  },
  itemPrice: {
    fontSize: FONT_SIZES.bodySmall,
    color: COLORS.textPrimary,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: SPACING.sm,
    marginTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  totalLabel: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  totalAmount: {
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
    color: COLORS.primary,
  },
});

export default OrderDetailScreen;
