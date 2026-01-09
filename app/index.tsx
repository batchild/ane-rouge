import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import {
  Appbar,
  BottomNavigation,
  Button,
  Card,
  Provider as PaperProvider,
  Text,
  TextInput,
} from 'react-native-paper';

interface MenuItem {
  id: number;
  name: string;
  category: 'Nourriture' | 'Boisson';
  price: number;
  stock: number;
  sold: number;
}

interface Transaction {
  id: number;
  itemName: string;
  price: number;
  time: string;
}

const LOW_STOCK_THRESHOLD = 5;

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inventory' | 'food' | 'drink'>('dashboard');
  const [navIndex, setNavIndex] = useState(0);

  const [items, setItems] = useState<MenuItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [notification, setNotification] = useState<string | null>(null);

  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<'Nourriture' | 'Boisson'>('Nourriture');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newItemStock, setNewItemStock] = useState('');

  const routes = [
    { key: 'dashboard', title: 'Dashboard', icon: 'view-dashboard' },
    { key: 'inventory', title: 'Stock', icon: 'archive' },
    { key: 'food', title: 'Food', icon: 'food' },
    { key: 'drink', title: 'Drinks', icon: 'cup' },
  ];

  const totals = useMemo(() => {
    const revenue = items.reduce((acc, item) => acc + item.price * item.sold, 0);
    const lowStockCount = items.filter(item => item.stock <= LOW_STOCK_THRESHOLD).length;
    return { revenue, lowStockCount };
  }, [items]);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2000);
  };

  const addItem = () => {
    if (!newItemName || !newItemPrice || !newItemStock) return;

    const newItem: MenuItem = {
      id: Date.now(),
      name: newItemName,
      category: newItemCategory,
      price: parseFloat(newItemPrice),
      stock: parseInt(newItemStock),
      sold: 0,
    };

    setItems(prev => [...prev, newItem]);
    setNewItemName('');
    setNewItemPrice('');
    setNewItemStock('');
    showNotification(`Ajouté: ${newItem.name}`);
  };

  const handleSale = (itemId: number) => {
    setItems(prev =>
      prev.map(item => {
        if (item.id === itemId && item.stock > 0) {
          setTransactions(prevTx => [
            {
              id: Date.now(),
              itemName: item.name,
              price: item.price,
              time: new Date().toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              }),
            },
            ...prevTx.slice(0, 49),
          ]);
          showNotification(`Vendu: ${item.name}`);
          return { ...item, stock: item.stock - 1, sold: item.sold + 1 };
        }
        return item;
      })
    );
  };

  const removeItem = (itemId: number) => {
    setItems(prev => prev.filter(item => item.id !== itemId));
  };

  const renderInventoryItem = ({ item }: { item: MenuItem }) => (
    <Card style={styles.card} elevation={2}>
      <Card.Title
        title={item.name}
        subtitle={`${item.price.toFixed(0)} XAF | Stock: ${item.stock}`}
        left={props => (
          <MaterialCommunityIcons
            {...props}
            name={item.category === 'Nourriture' ? 'food' : 'cup'}
            size={24}
          />
        )}
        right={() => (
          <Button onPress={() => removeItem(item.id)}>
            <Feather name="trash-2" size={20} color="red" />
          </Button>
        )}
      />
      <Card.Actions>
        <Button
          mode="contained"
          onPress={() => handleSale(item.id)}
          disabled={item.stock === 0}
        >
          {item.stock > 0 ? 'Vendre' : 'Épuisé'}
        </Button>
      </Card.Actions>
    </Card>
  );

  const renderCategoryItem = ({ item }: { item: MenuItem }) => (
    <Card style={styles.card} elevation={2}>
      <Card.Title title={item.name} subtitle={`${item.price.toFixed(0)} XAF`} />
      <Card.Content>
        <Text>Stock: {item.stock}</Text>
        {item.stock <= LOW_STOCK_THRESHOLD && (
          <Text style={{ color: 'orange' }}>Stock faible !</Text>
        )}
      </Card.Content>
      <Card.Actions>
        <Button
          mode="contained"
          onPress={() => handleSale(item.id)}
          disabled={item.stock === 0}
        >
          {item.stock > 0 ? 'Vendre' : 'Épuisé'}
        </Button>
      </Card.Actions>
    </Card>
  );

  const renderScene = () => null;

  return (
    <PaperProvider>
      <Appbar.Header>
        <Appbar.Content
          title="RESO MANAGER"
          subtitle={`Chiffre d'affaires: ${totals.revenue.toFixed(0)} XAF`}
        />
      </Appbar.Header>

      <ScrollView style={styles.container}>
        {notification && <Text style={styles.notification}>{notification}</Text>}

        {activeTab === 'dashboard' && (
          <View>
            <Card style={styles.card}>
              <Card.Content>
                <Text>Chiffre d'affaires total: {totals.revenue.toFixed(0)} XAF</Text>
                <Text>Articles en stock faible: {totals.lowStockCount}</Text>
              </Card.Content>
            </Card>

            <Text style={styles.sectionTitle}>Transactions récentes</Text>
            {transactions.length === 0 ? (
              <Text style={{ textAlign: 'center', marginVertical: 10 }}>
                Aucune transaction
              </Text>
            ) : (
              transactions.map(tx => (
                <Card key={tx.id} style={styles.card}>
                  <Card.Title
                    title={tx.itemName}
                    subtitle={`${tx.price.toFixed(0)} XAF • ${tx.time}`}
                  />
                </Card>
              ))
            )}
          </View>
        )}

        {activeTab === 'inventory' && (
          <View>
            <Text style={styles.sectionTitle}>Ajouter un article</Text>

            <TextInput
              label="Nom"
              value={newItemName}
              onChangeText={setNewItemName}
              mode="outlined"
              style={styles.input}
            />
            <TextInput
              label="Prix (XAF)"
              value={newItemPrice}
              onChangeText={setNewItemPrice}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />
            <TextInput
              label="Quantité"
              value={newItemStock}
              onChangeText={setNewItemStock}
              keyboardType="number-pad"
              mode="outlined"
              style={styles.input}
            />

            <View style={{ flexDirection: 'row', marginBottom: 10 }}>
              <Button
                mode={newItemCategory === 'Nourriture' ? 'contained' : 'outlined'}
                onPress={() => setNewItemCategory('Nourriture')}
                style={{ flex: 1, marginRight: 5 }}
              >
                Nourriture
              </Button>
              <Button
                mode={newItemCategory === 'Boisson' ? 'contained' : 'outlined'}
                onPress={() => setNewItemCategory('Boisson')}
                style={{ flex: 1 }}
              >
                Boisson
              </Button>
            </View>

            <Button mode="contained" onPress={addItem}>
              Ajouter
            </Button>

            <FlatList
              data={items}
              keyExtractor={item => item.id.toString()}
              renderItem={renderInventoryItem}
              style={{ marginBottom: 80 }}
            />
          </View>
        )}

        {(activeTab === 'food' || activeTab === 'drink') && (
          <FlatList
            data={items.filter(i =>
              activeTab === 'food'
                ? i.category === 'Nourriture'
                : i.category === 'Boisson'
            )}
            keyExtractor={item => item.id.toString()}
            renderItem={renderCategoryItem}
            style={{ marginBottom: 80 }}
          />
        )}
      </ScrollView>

      <BottomNavigation
        navigationState={{ index: navIndex, routes }}
        onIndexChange={(index) => {
          setNavIndex(index);
          setActiveTab(routes[index].key as any);
        }}
        renderScene={renderScene}
        barStyle={{ backgroundColor: '#ffffff' }}
      />
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10, backgroundColor: '#f8fafc' },
  card: { marginVertical: 5 },
  notification: {
    textAlign: 'center',
    padding: 6,
    backgroundColor: '#4ade80',
    color: 'white',
    borderRadius: 6,
    marginBottom: 8,
  },
  sectionTitle: { fontWeight: 'bold', fontSize: 16, marginVertical: 10 },
  input: { marginBottom: 10 },
});
