
import { Link, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import db from '@/database/db';

interface Customer {
  id: number;
  name: string;
  phone: string;
}

export default function CustomersScreen() {
  const [customers, setCustomers] = useState<Customer[]>([]);

  const fetchCustomers = useCallback(() => {
    db.transaction(tx => {
      tx.executeSql(
        'SELECT * FROM customers',
        [],
        (_, { rows }) => {
          setCustomers(rows._array);
        },
      );
    });
  }, []);

  useFocusEffect(fetchCustomers);

  const renderItem = ({ item }: { item: Customer }) => (
    <View style={styles.customerItem}>
      <Text style={styles.customerName}>{item.name}</Text>
      <Text>{item.phone}</Text>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Customers</ThemedText>
      <FlatList
        data={customers}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        ListEmptyComponent={<Text>No customers yet.</Text>}
        style={styles.customerList}
      />
      <Link href="/customers/new" style={styles.addButton}>
        <Text style={styles.addButtonText}>Add New Customer</Text>
      </Link>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  customerList: {
    flex: 1,
    marginTop: 16,
  },
  customerItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  customerName: {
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
