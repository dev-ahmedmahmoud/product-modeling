import { useRef, useEffect, ReactNode } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Group } from 'three';
import { useSnapshot } from 'valtio';
import state from '../../store';

interface ShirtRotatorProps {
  children: ReactNode;
}

const ShirtRotator: React.FC<ShirtRotatorProps> = ({ children }) => {
  const group = useRef<Group>(null);
  const snap = useSnapshot(state);
  const { gl } = useThree();
  
  const isDragging = useRef(false);
  const previousMouseX = useRef(0);
  const rotationVelocity = useRef(0);
  const targetRotationY = useRef(0);

  useEffect(() => {
    if (!snap.startControls) return;

    const handleMouseDown = (event: MouseEvent) => {
      if (event.button !== 0) return; // Only left click
      isDragging.current = true;
      previousMouseX.current = event.clientX;
      state.isRotating = true;
      gl.domElement.style.cursor = 'grabbing';
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (!isDragging.current) return;
      
      const deltaX = event.clientX - previousMouseX.current;
      const rotationSpeed = 0.005;
      
      rotationVelocity.current = deltaX * rotationSpeed;
      targetRotationY.current += rotationVelocity.current;
      
      // Apply rotation limits (180 degrees = π radians)
      const maxRotation = Math.PI / 2.5; // About 72 degrees each direction
      targetRotationY.current = Math.max(-maxRotation, Math.min(maxRotation, targetRotationY.current));
      
      previousMouseX.current = event.clientX;
    };

    const handleMouseUp = () => {
      isDragging.current = false;
      state.isRotating = false;
      gl.domElement.style.cursor = 'grab';
    };

    // Touch events for mobile
    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      isDragging.current = true;
      previousMouseX.current = event.touches[0].clientX;
      state.isRotating = true;
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (!isDragging.current || event.touches.length !== 1) return;
      
      const deltaX = event.touches[0].clientX - previousMouseX.current;
      const rotationSpeed = 0.005;
      
      rotationVelocity.current = deltaX * rotationSpeed;
      targetRotationY.current += rotationVelocity.current;
      
      const maxRotation = Math.PI / 2.5;
      targetRotationY.current = Math.max(-maxRotation, Math.min(maxRotation, targetRotationY.current));
      
      previousMouseX.current = event.touches[0].clientX;
    };

    const handleTouchEnd = () => {
      isDragging.current = false;
      state.isRotating = false;
    };

    // Add event listeners
    gl.domElement.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    gl.domElement.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchmove', handleTouchMove);
    window.addEventListener('touchend', handleTouchEnd);

    // Set cursor style
    gl.domElement.style.cursor = 'grab';

    return () => {
      gl.domElement.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      gl.domElement.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      gl.domElement.style.cursor = 'default';
    };
  }, [snap.startControls, gl.domElement]);

  useFrame((_, delta) => {
    if (!group.current) return;

    // Smooth rotation interpolation
    if (Math.abs(group.current.rotation.y - targetRotationY.current) > 0.001) {
      group.current.rotation.y += (targetRotationY.current - group.current.rotation.y) * delta * 10;
    }

    // Add slight damping when not dragging
    if (!isDragging.current) {
      rotationVelocity.current *= 0.95;
    }
  });

  return <group ref={group}>{children}</group>;
};

export default ShirtRotator;