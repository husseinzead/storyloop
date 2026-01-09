
import { Link, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import db from '@/database/db';

interface Order {
  id: number;
  customer_name: string;
  device_name: string;
  status: string;
}

export default function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);

  const fetchOrders = useCallback(() => {
    db.transaction(tx => {
      tx.executeSql(
        `SELECT o.id, c.name as customer_name, o.device_name, o.status
         FROM orders o
         JOIN customers c ON o.customer_id = c.id`,
        [],
        (_, { rows }) => {
          setOrders(rows._array);
        },
      );
    });
  }, []);

  useFocusEffect(fetchOrders);

  const renderItem = ({ item }: { item: Order }) => (
    <View style={styles.orderItem}>
      <Text style={styles.deviceName}>{item.device_name}</Text>
      <Text>Customer: {item.customer_name}</Text>
      <Text>Status: {item.status}</Text>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Orders</ThemedText>
      <FlatList
        data={orders}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        ListEmptyComponent={<Text>No orders yet.</Text>}
        style={styles.orderList}
      />
      <Link href="/orders/new" style={styles.addButton}>
        <Text style={styles.addButtonText}>Add New Order</Text>
      </Link>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  orderList: {
    flex: 1,
    marginTop: 16,
  },
  orderItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  deviceName: {
    fontWeight: 'bold',
  },
  addButton: {
    backgroundColor: '#007BFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
