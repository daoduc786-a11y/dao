import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';
import Input from '../components/Input';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/services';
import * as Location from 'expo-location';

const CreateOrderScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([{ product_name: '', quantity: 1, price: '' }]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        return;
      }
    })();
  }, []);

  const getCurrentLocation = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Lỗi', 'Quyền truy cập vị trí bị từ chối');
        return;
      }
      let location = await Location.getCurrentPositionAsync({});
      setAddress(`Vị trí hiện tại: ${location.coords.latitude}, ${location.coords.longitude}`);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể lấy vị trí hiện tại');
    }
  };

  const addItem = () => {
    setItems([...items, { product_name: '', quantity: 1, price: '' }]);
  };

  const removeItem = (index) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const updateItem = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => {
      const qty = parseInt(item.quantity) || 0;
      const price = parseFloat(item.price) || 0;
      return sum + (qty * price);
    }, 0);
  };

  const handleCreateOrder = async () => {
    if (!address.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập địa chỉ giao hàng');
      return;
    }

    const validItems = items.filter(item => item.product_name.trim() && item.price);
    if (validItems.length === 0) {
      Alert.alert('Lỗi', 'Vui lòng thêm ít nhất một sản phẩm');
      return;
    }

    setIsLoading(true);
    try {
      const orderData = {
        delivery_address: address,
        notes: notes,
        items: validItems.map(item => ({
          product_name: item.product_name,
          quantity: parseInt(item.quantity),
          price: parseFloat(item.price),
        })),
      };

      await orderService.createOrder(orderData);
      Alert.alert('Thành công', 'Đơn hàng đã được tạo', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Lỗi', error.response?.data?.error || 'Không thể tạo đơn hàng');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Input
        label="Địa chỉ giao hàng"
        value={address}
        onChangeText={setAddress}
        placeholder="Nhập địa chỉ giao hàng"
      />

      <TouchableOpacity style={styles.locationButton} onPress={getCurrentLocation}>
        <Text style={styles.locationText}>📍 Sử dụng vị trí hiện tại</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Danh sách sản phẩm</Text>

      {items.map((item, index) => (
        <View key={index} style={styles.itemCard}>
          <View style={styles.itemHeader}>
            <Text style={styles.itemTitle}>Sản phẩm {index + 1}</Text>
            {items.length > 1 && (
              <TouchableOpacity onPress={() => removeItem(index)}>
                <Text style={styles.removeText}>Xóa</Text>
              </TouchableOpacity>
            )}
          </View>

          <Input
            label="Tên sản phẩm"
            value={item.product_name}
            onChangeText={(value) => updateItem(index, 'product_name', value)}
            placeholder="Nhập tên sản phẩm"
          />

          <View style={styles.row}>
            <View style={styles.halfInput}>
              <Input
                label="Số lượng"
                value={String(item.quantity)}
                onChangeText={(value) => updateItem(index, 'quantity', value)}
                placeholder="1"
                keyboardType="numeric"
              />
            </View>
            <View style={styles.halfInput}>
              <Input
                label="Giá (VNĐ)"
                value={item.price}
                onChangeText={(value) => updateItem(index, 'price', value)}
                placeholder="0"
                keyboardType="numeric"
              />
            </View>
          </View>
        </View>
      ))}

      <TouchableOpacity style={styles.addItemButton} onPress={addItem}>
        <Text style={styles.addItemText}>+ Thêm sản phẩm</Text>
      </TouchableOpacity>

      <Input
        label="Ghi chú"
        value={notes}
        onChangeText={setNotes}
        placeholder="Ghi chú cho tài xế (tùy chọn)"
        multiline
      />

      <View style={styles.totalContainer}>
        <Text style={styles.totalLabel}>Tổng cộng:</Text>
        <Text style={styles.totalAmount}>{calculateTotal().toLocaleString('vi-VN')} VNĐ</Text>
      </View>

      <Button
        title={isLoading ? 'Đang tạo...' : 'Tạo đơn hàng'}
        onPress={handleCreateOrder}
        disabled={isLoading}
      />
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
  locationButton: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 8,
    marginBottom: SPACING.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  locationText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: FONT_SIZES.h3,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  itemCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.md,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  itemTitle: {
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  removeText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.bodySmall,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  halfInput: {
    flex: 1,
  },
  addItemButton: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 8,
    marginBottom: SPACING.md,
    alignItems: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
  },
  addItemText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 8,
    marginBottom: SPACING.md,
  },
  totalLabel: {
    fontSize: FONT_SIZES.h3,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  totalAmount: {
    fontSize: FONT_SIZES.h2,
    fontWeight: '700',
    color: COLORS.primary,
  },
});

export default CreateOrderScreen;
