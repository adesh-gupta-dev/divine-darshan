'use client';
import {useLayoutEffect,useRef} from 'react';
import {useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import type {OrbitControls as OrbitControlsImpl} from 'three-stdlib';
import * as THREE from 'three';
import {CAMERA,framingFov} from '@/features/temple/domain/camera-layout';

export function CameraController({resetKey,disabled,reduced}:{resetKey:number;disabled:boolean;reduced:boolean}) {
  const controls=useRef<OrbitControlsImpl>(null);
  const camera=useThree(s=>s.camera);
  const size=useThree(s=>s.size);
  useLayoutEffect(()=>{
    const perspective=camera as THREE.PerspectiveCamera;
    perspective.aspect=size.width/Math.max(1,size.height);
    perspective.fov=framingFov(perspective.aspect);
    perspective.updateProjectionMatrix();
  },[camera,size.width,size.height]);
  useLayoutEffect(()=>{
    const c=controls.current;if(!c)return;
    const damping=c.enableDamping;c.enableDamping=false;c.reset();
    camera.position.set(...CAMERA.position);c.target.set(...CAMERA.target);
    camera.lookAt(c.target);c.update();c.saveState();c.enableDamping=damping;
  },[camera,resetKey]);
  return <OrbitControls ref={controls} makeDefault target={CAMERA.target} enabled={!disabled}
    enablePan={false} enableDamping={!reduced} dampingFactor={.1}
    minDistance={CAMERA.minDistance} maxDistance={CAMERA.maxDistance}
    minPolarAngle={CAMERA.minPolar} maxPolarAngle={CAMERA.maxPolar}
    minAzimuthAngle={-CAMERA.maxAzimuth} maxAzimuthAngle={CAMERA.maxAzimuth}
    rotateSpeed={.6} zoomSpeed={.65} autoRotate={false}/>;
}

