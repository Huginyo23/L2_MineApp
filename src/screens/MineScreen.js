import { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Pressable, FlatList, StyleSheet } from 'react-native';
import { UPGRADES } from '../data/upgrades';
import { OWNER } from '../config';

function getCost(baseCost, owned) {
  return Math.floor(baseCost * Math.pow(1.4, owned));
}

export default function MineScreen() {
  const [crystals, setCrystals] = useState(0);
  const [owned, setOwned] = useState({});
  const autoRef = useRef(0);

  const clickPower = 1
    + UPGRADES.filter(u => u.type === 'click').reduce((sum, u) => sum + u.value * (owned[u.id] || 0), 0);

  useEffect(() => {
    const autoPerSec = UPGRADES.filter(u => u.type === 'auto')
      .reduce((sum, u) => sum + u.value * (owned[u.id] || 0), 0);
    autoRef.current = autoPerSec;
  }, [owned]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (autoRef.current > 0) {
        setCrystals(c => c + autoRef.current);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  function buy(upgrade) {
    const cost = getCost(upgrade.baseCost, owned[upgrade.id] || 0);
    if (crystals >= cost) {
      setCrystals(c => c - cost);
      setOwned(prev => ({ ...prev, [upgrade.id]: (prev[upgrade.id] || 0) + 1 }));
    }
  }

  function renderItem({ item }) {
    const count = owned[item.id] || 0;
    const cost = getCost(item.baseCost, count);
    const canBuy = crystals >= cost;

    return (
      <View style={styles.row}>
        <View style={styles.info}>
          <Text style={styles.name}>
            {item.name} <Text style={styles.owned}>x{count}</Text>
          </Text>
          <Text style={styles.description}>{item.description}</Text>
        </View>
        <TouchableOpacity
          style={[styles.button, !canBuy && styles.buttonDisabled]}
          onPress={() => buy(item)}
          disabled={!canBuy}
        >
          <Text style={styles.buttonText}>{cost} 💎</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mina de Cristales · {OWNER}</Text>
      <Text style={styles.counter}>{crystals} 💎</Text>
      <Text style={styles.perSec}>+{clickPower}/toque</Text>

      <Pressable
        style={({ pressed }) => [styles.mineButton, pressed && styles.minePressed]}
        onPress={() => setCrystals(c => c + clickPower)}
      >
        <Text style={styles.mineEmoji}>💎</Text>
      </Pressable>

      <Text style={styles.shopTitle}>Tienda de mejoras</Text>
      <FlatList
        data={UPGRADES}
        keyExtractor={item => item.id}
        renderItem={renderItem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1B1F3B', paddingTop: 50, paddingHorizontal: 16 },
  title: { color: '#FFFFFF', fontSize: 24, fontWeight: 'bold', textAlign: 'center' },
  counter: { color: '#F6C343', fontSize: 48, fontWeight: 'bold', textAlign: 'center', marginTop: 8 },
  perSec: { color: '#A0A6D0', fontSize: 14, textAlign: 'center', marginBottom: 12 },
  mineButton: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  minePressed: { transform: [{ scale: 0.85 }], opacity: 0.7 },
  mineEmoji: { fontSize: 100 },
  shopTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 12, marginBottom: 8, borderRadius: 12, backgroundColor: '#262B52' },
  info: { flex: 1, marginRight: 12 },
  name: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  owned: { color: '#4FD1C5' },
  description: { color: '#A0A6D0', fontSize: 13, marginTop: 2 },
  button: { minWidth: 80, alignItems: 'center', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, backgroundColor: '#F6C343' },
  buttonDisabled: { opacity: 0.35 },
  buttonText: { color: '#1B1F3B', fontWeight: 'bold' },
});
