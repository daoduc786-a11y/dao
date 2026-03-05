import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';
import OrderCard from '../components/OrderCard';
import OnlineToggle from '../components/OnlineToggle';
import { orderService, driverService, authService } from '../services/services';
import { useAuth } from '../context/AuthContext';

const HomeScreen = ({ navigation }) => {
  const { user, isOnline, setOnlineStatus, updateUser } = useAuth();
  const [availableOrders, setAvailableOrders] = useState([]);
  const [activeOrders, setActiveOrders] = useState([]);
  const [stats, setStats] = useState({ today_deliveries: 0, today_earnings: 0 });
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('available');

  useEffect(() => {
    fetchData();
  }, [isOnline]);

  const fetchData = async () => {
    try {
      if (isOnline) {
        const orders = await orderService.getAvailableOrders();
        setAvailableOrders(orders);
      }
      const myOrders = await orderService.getOrders();
      setActiveOrders(myOrders.filter(o => o.status !== 'completed' && o.status !== 'cancelled'));
      const driverStats = await driverService.getStats();
      setStats(driverStats);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, [isOnline]);

  const handleToggleOnline = async () => {
    try {
      const newStatus = !isOnline;
      await authService.toggleOnline(newStatus);
      setOnlineStatus(newStatus);
      updateUser({ is_online: newStatus });
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể thay đổi trạng thái');
    }
  };

  const handleAcceptOrder = async (orderId) => {
    try {
      await orderService.acceptOrder(orderId);
      Alert.alert('Thành công', 'Bạn đã nhận đơn hàng', [
        { text: 'OK', onPress: fetchData }
      ]);
    } catch (error) {
      Alert.alert('Lỗi', error.response?.data?.error || 'Không thể nhận đơn');
    }
  };

  const handleOrderPress = (order) => {
    navigation.navigate('OrderDetail', { orderId: order.id });
  };

  const renderTab = (tab, label) => (
    <TouchableOpacity
      style={[styles.tab, activeTab === tab && styles.activeTab]}
      onPress={() => setActiveTab(tab)}
    >
      <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Xin chào!</Text>
        <Text style={styles.userName}>{user?.name || 'Tài xế'}</Text>
      </View>

      <OnlineToggle isOnline={isOnline} onToggle={handleToggleOnline} />

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.today_deliveries}</Text>
          <Text style={styles.statLabel}>Đơn hôm nay</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.today_earnings.toLocaleString('vi-VN')}đ</Text>
          <Text style={styles.statLabel}>Thu nhập hôm nay</Text>
        </View>
      </View>

      <View style={styles.tabContainer}>
        {renderTab('available', `Đơn chờ (${availableOrders.length})`)}
        {renderTab('active', `Đang giao (${activeOrders.length})`)}
      </View>

      <FlatList
        data={activeTab === 'available' ? availableOrders : activeOrders}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <OrderCard 
            order={item} 
            onPress={handleOrderPress}
            showAcceptButton={activeTab === 'available'}
            onAccept={handleAcceptOrder}
          />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>📦</Text>
            <Text style={styles.emptyTitle}>
              {activeTab === 'available' ? 'Không có đơn chờ' : 'Không có đơn đang giao'}
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.primary,
    padding: SPACING.lg,
    paddingTop: SPACING.xl,
  },
  welcomeText: {
    fontSize: FONT_SIZES.body,
    color: COLORS.surface,
    opacity: 0.8,
  },
  userName: {
    fontSize: FONT_SIZES.h2,
    fontWeight: '600',
    color: COLORS.surface,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  statValue: {
    fontSize: FONT_SIZES.h2,
    fontWeight: '700',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: FONT_SIZES.caption,
    color: COLORS.textSecondary,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: FONT_SIZES.bodySmall,
    color: COLORS.textSecondary,
  },
  activeTabText: {
    color: COLORS.surface,
    fontWeight: '600',
  },
  listContent: {
    padding: SPACING.md,
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: SPACING.xxl,
  },
  emptyText: {
    fontSize: 64,
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.h3,
    color: COLORS.textSecondary,
  },
});

export default HomeScreen;
