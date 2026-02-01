import React, { Suspense, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, Text, TextInput, SafeAreaView, PanResponder, Pressable, Modal } from 'react-native';
import { Canvas } from '@react-three/fiber/native';
import Badge3D from './src/components/Badge3D';

export default function App() {
  const rotationYRef = useRef(0);
  const savedRotationRef = useRef(0);
  const [name, setName] = useState('Waffle');
  const [gender, setGender] = useState('♂');
  const [breed, setBreed] = useState('shiba-inu');
  const [breedPickerVisible, setBreedPickerVisible] = useState(false);

  const breedOptions = [
    { label: 'Shiba Inu', value: 'shiba-inu' },
    { label: 'Golden Retriever', value: 'golden-retriever' },
  ];
  const selectedBreedLabel =
    breedOptions.find((option) => option.value === breed)?.label ?? 'Shiba Inu';

  const modelSource = breed === 'golden-retriever'
    ? require('./assets/16.glb')
    : require('./assets/15.glb');

  // 配置手势：拖动时更新旋转角度（不依赖 reanimated）
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          savedRotationRef.current = rotationYRef.current;
        },
        onPanResponderMove: (_, gestureState) => {
          // 调整灵敏度：gestureState.dx / 60
          rotationYRef.current = savedRotationRef.current + gestureState.dx / 60;
        },
      }),
    []
  );


  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        
        {/* 输入区域 */}
        <View style={styles.inputBar}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Name"
            placeholderTextColor="#666"
            style={styles.input}
          />
          <View style={styles.genderRow}>
            <Pressable
              onPress={() => setGender('♂')}
              style={[styles.genderButton, gender === '♂' && styles.genderButtonActive]}
            >
              <Text style={[styles.genderText, gender === '♂' && styles.genderTextActive]}>♂</Text>
            </Pressable>
            <Pressable
              onPress={() => setGender('♀')}
              style={[styles.genderButton, gender === '♀' && styles.genderButtonActive]}
            >
              <Text style={[styles.genderText, gender === '♀' && styles.genderTextActive]}>♀</Text>
            </Pressable>
          </View>
          <Pressable
            style={styles.selectRow}
            onPress={() => setBreedPickerVisible(true)}
          >
            <Text style={styles.selectText}>{selectedBreedLabel}</Text>
            <Text style={styles.selectChevron}>▾</Text>
          </Pressable>
        </View>

        {/* 3D 交互区域 */}
        <View style={styles.canvasContainer}>
          {/* 用普通 View + PanResponder 捕捉拖动 */}
          <View style={styles.gestureZone} {...panResponder.panHandlers}>
            <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
              {/* 灯光设置：更立体的三点布光 */}
              <ambientLight intensity={0.2} />
              {/* 主光 */}
              <directionalLight position={[5, 6, 8]} intensity={1.1} />
              {/* 辅光 */}
              <directionalLight position={[-6, 2, 4]} intensity={0.6} />
              {/* 轮廓光 */}
              <directionalLight position={[-2, 6, -8]} intensity={0.8} />
              {/* 底部补光 */}
              <pointLight position={[0, -6, 0]} intensity={0.35} />
              
              <Suspense fallback={null}>
                <Badge3D rotationYRef={rotationYRef} name={name} gender={gender} modelSource={modelSource} />
              </Suspense>
            </Canvas>
          </View>
        </View>
        <Modal
          transparent
          animationType="fade"
          visible={breedPickerVisible}
          onRequestClose={() => setBreedPickerVisible(false)}
        >
          <Pressable style={styles.modalBackdrop} onPress={() => setBreedPickerVisible(false)}>
            <Pressable style={styles.modalSheet} onPress={() => {}}>
              {breedOptions.map((option) => {
                const selected = option.value === breed;
                return (
                  <Pressable
                    key={option.value}
                    style={[styles.optionRow, selected && styles.optionRowSelected]}
                    onPress={() => {
                      setBreed(option.value);
                      setBreedPickerVisible(false);
                    }}
                  >
                    <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </Pressable>
          </Pressable>
        </Modal>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000', // 深色背景
  },
  safeArea: {
    flex: 1,
  },
  inputBar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 10,
  },
  input: {
    height: 44,
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: '#111',
    color: '#fff',
    borderWidth: 1,
    borderColor: '#222',
  },
  selectRow: {
    height: 44,
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: '#111',
    borderWidth: 1,
    borderColor: '#222',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: {
    color: '#fff',
    fontSize: 16,
  },
  selectChevron: {
    color: '#777',
    fontSize: 16,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#1c1c1e',
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 12,
    overflow: 'hidden',
  },
  optionRow: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2e',
  },
  optionRowSelected: {
    backgroundColor: '#2a2a2e',
  },
  optionText: {
    color: '#fff',
    fontSize: 16,
  },
  optionTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  genderRow: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111',
    borderWidth: 1,
    borderColor: '#222',
  },
  genderButtonActive: {
    borderColor: '#555',
    backgroundColor: '#1a1a1a',
  },
  genderText: {
    color: '#777',
    fontSize: 18,
    fontWeight: '600',
  },
  genderTextActive: {
    color: '#fff',
  },
  canvasContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gestureZone: {
    width: '100%',
    height: '100%',
  },
});
