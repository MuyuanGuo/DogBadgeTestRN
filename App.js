import React, { Suspense, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, TextInput, SafeAreaView, PanResponder } from 'react-native';
import { Canvas } from '@react-three/fiber/native';
import Badge3D from './src/components/Badge3D';

export default function App() {
  const rotationYRef = useRef(0);
  const savedRotationRef = useRef(0);
  const [name, setName] = useState('Waffle');
  const [gender, setGender] = useState('Boy');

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
          <TextInput
            value={gender}
            onChangeText={setGender}
            placeholder="Gender"
            placeholderTextColor="#666"
            style={styles.input}
          />
        </View>

        {/* 3D 交互区域 */}
        <View style={styles.canvasContainer}>
          {/* 用普通 View + PanResponder 捕捉拖动 */}
          <View style={styles.gestureZone} {...panResponder.panHandlers}>
            <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
              {/* 灯光设置 */}
              <ambientLight intensity={0.5} />
              <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1000} />
              <pointLight position={[-10, -10, -10]} intensity={500} />
              
              <Suspense fallback={null}>
                <Badge3D rotationYRef={rotationYRef} name={name} gender={gender} />
              </Suspense>
            </Canvas>
          </View>
        </View>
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
