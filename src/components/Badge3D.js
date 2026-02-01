import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber/native';
import { useGLTF } from '@react-three/drei/native';
import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader';
import nameFontJson from 'three/examples/fonts/helvetiker_regular.typeface.json';
import genderFontJson from '../../assets/fonts/MPLUSRounded1c-Regular.typeface.json';

export default function Badge3D({ rotationYRef, name, gender, modelSource }) {
  const groupRef = useRef();
  const modelGroupRef = useRef();
  const textGroupRef = useRef();
  
  // 加载您的 3D 模型
  const { scene } = useGLTF(modelSource);

  const nameFont = useMemo(() => new FontLoader().parse(nameFontJson), []);
  const genderFont = useMemo(() => new FontLoader().parse(genderFontJson), []);

  const nameGeometry = useMemo(() => {
    const shapes = nameFont.generateShapes(name || '', 0.3);
    const geometry = new THREE.ShapeGeometry(shapes);
    geometry.scale(-1, 1, 1); // 修正左右镜像
    geometry.computeBoundingBox();
    if (geometry.boundingBox) {
      const center = new THREE.Vector3();
      geometry.boundingBox.getCenter(center);
      geometry.translate(-center.x, -center.y, 0);
    }
    return geometry;
  }, [name, nameFont]);

  const genderGeometry = useMemo(() => {
    const shapes = genderFont.generateShapes(gender || '', 0.32);
    const geometry = new THREE.ShapeGeometry(shapes);
    geometry.scale(-1.1, 1.1, 1); // 放大一点以显得更粗
    geometry.computeBoundingBox();
    if (geometry.boundingBox) {
      const center = new THREE.Vector3();
      geometry.boundingBox.getCenter(center);
      geometry.translate(-center.x, -center.y, 0);
    }
    return geometry;
  }, [gender, genderFont]);

  useEffect(() => () => nameGeometry.dispose(), [nameGeometry]);
  useEffect(() => () => genderGeometry.dispose(), [genderGeometry]);

  // 每一帧更新旋转角度
  useFrame(() => {
    if (groupRef.current) {
      const rotation = rotationYRef?.current || 0;
      groupRef.current.rotation.y = rotation;
      if (textGroupRef.current) {
        const normalized =
          ((rotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        textGroupRef.current.visible =
          normalized > Math.PI / 2 && normalized < Math.PI * 1.5;
      }
    }
  });

  return (
    <group ref={groupRef}>
      {/* --- 您的 3D 模型 --- */}
      {/* 缩放 scale 和旋转 rotation 可能需要根据实际模型效果进行微调 */}
      <group ref={modelGroupRef} scale={0.9} position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <primitive object={scene} />

        {/* --- 背面文字（只在背面可见） --- */}
        {/* 文字几何在本地 XY 平面，贴在模型背面 */}
        <group ref={textGroupRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.02]}>
        <mesh geometry={nameGeometry} position={[0, 0.24, 0.001]}>
          <meshBasicMaterial
            color="#ffffff"
            polygonOffset
            polygonOffsetFactor={-2}
            polygonOffsetUnits={-2}
            depthTest={false}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh geometry={genderGeometry} position={[0, -0.40, 0.001]}>
          <meshBasicMaterial
            color="#aaaaaa"
            polygonOffset
            polygonOffsetFactor={-2}
            polygonOffsetUnits={-2}
            depthTest={false}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
      </group>
    </group>
  );
}
