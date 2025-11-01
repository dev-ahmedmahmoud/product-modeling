import { useRef, ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { easing } from 'maath';
import { useSnapshot } from 'valtio';
import { Group, Vector3 } from 'three';

import state from '../../store';

interface CameraRigProps {
  children: ReactNode;
}

const CameraRig: React.FC<CameraRigProps> = ({ children }) => {
  const group = useRef<Group>(null);
  const snap = useSnapshot(state);

  useFrame((frameState, delta) => {
    if (snap.isRotating) return;
    
    const isBreakpoint = window.innerWidth <= 1260;
    const isMobile = window.innerWidth <= 600;

    // set the initial position of the model
    let targetPosition: [number, number, number] = [-0.4, 0, 2];
    if(snap.intro) {
      if(isBreakpoint) targetPosition = [0, 0, 2];
      if(isMobile) targetPosition = [0, 0.2, 2.5];
    } else {
      if(isMobile) targetPosition = [0, 0, 2.5]
      else targetPosition = [0, 0, 2];
    }

    // set model camera position
    easing.damp3(frameState.camera.position, targetPosition, 0.25, delta)

    // Check if camera animation is complete
    if (!snap.startControls) {
      const currentPosition = frameState.camera.position;
      const target = new Vector3(...targetPosition);
      const distance = currentPosition.distanceTo(target);
      
      // Set startControls to true when camera is very close to target position
      if (distance < 0.1 && snap.intro === false) {
        state.startControls = true;
      }
    }

    // set the model rotation smoothly
    if (group.current) {
      easing.dampE(
        group.current.rotation,
        [frameState.pointer.y / 10, -frameState.pointer.x / 5, 0],
        0.25,
        delta
      )
    }
  })
  return <group ref={group}>{children}</group>
}

export default CameraRig