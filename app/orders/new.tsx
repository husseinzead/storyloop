
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Button,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import db from '@/database/db';

interface Customer {
  id: number;
  name: string;
}

export default function NewOrderScreen() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [deviceName, setDeviceName] = useState('');
  const [issue, setIssue] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    db.transaction(tx => {
      tx.executeSql(
        'SELECT id, name FROM customers',
        [],
        (_, { rows }) => {
          setCustomers(rows._array);
        },
      );
    });
  }, []);

  const handleCustomerNameChange = (text: string) => {
    setCustomerName(text);
    setSelectedCustomer(null);
    if (text.length > 0) {
      setFilteredCustomers(
        customers.filter(c => c.name.toLowerCase().includes(text.toLowerCase())),
      );
      setShowDropdown(true);
    } else {
      setShowDropdown(false);
    }
  };

  const onSelectCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setCustomerName(customer.name);
    setShowDropdown(false);
  };

  const addOrder = () => {
    if (selectedCustomer) {
      db.transaction(tx => {
        tx.executeSql(
          'INSERT INTO orders (customer_id, device_name, issue_description) VALUES (?, ?, ?)',
          [selectedCustomer.id, deviceName, issue],
          () => router.back(),
        );
      });
    } else {
      db.transaction(tx => {
        tx.executeSql(
          'INSERT INTO customers (name) VALUES (?)',
          [customerName],
          (_, { insertId }) => {
            if (insertId) {
              tx.executeSql(
                'INSERT INTO orders (customer_id, device_name, issue_description) VALUES (?, ?, ?)',
                [insertId, deviceName, issue],
                () => router.back(),
              );
            }
          },
        );
      });
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">New Order</ThemedText>
      <View>
        <TextInput
          style={styles.input}
          placeholder="Customer Name"
          value={customerName}
          onChangeText={handleCustomerNameChange}
          onFocus={() => setShowDropdown(true)}
        />
        {showDropdown && filteredCustomers.length > 0 && (
          <FlatList
            data={filteredCustomers}
            keyExtractor={item => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity onPress={() => onSelectCustomer(item)}>
                <Text style={styles.dropdownItem}>{item.name}</Text>
              </TouchableOpacity>
            )}
            style={styles.dropdown}
          />
        )}
      </View>
      <TextInput
        style={styles.input}
        placeholder="Device Name"
        value={deviceName}
        onChangeText={setDeviceName}
      />
      <TextInput
        style={styles.input}
        placeholder="Issue Description"
        value={issue}
        onChangeText={setIssue}
      />
      <Button title="Add Order" onPress={addOrder} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  dropdown: {
    maxHeight: 150,
    borderColor: '#CCCCCC',
    borderWidth: 1,
    borderRadius: 8,
  },
  dropdownItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#CCCCCC',
  },
});
