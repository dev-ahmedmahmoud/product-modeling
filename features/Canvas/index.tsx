import { useSnapshot } from "valtio";
import { Canvas } from "@react-three/fiber";
import { Environment, Center } from "@react-three/drei";

import Shirt from "./Shirt";
import CameraRig from "./CameraRig";
import ShirtRotator from "./ShirtRotator";
import state from "../../store";

const CanvasModel: React.FC = () => {
  const snap = useSnapshot(state);

  return (
    <Canvas
      shadows
      camera={{ position: [0, 0, 0], fov: 25 }}
      gl={{ preserveDrawingBuffer: true }}
      className="w-full max-w-full h-full transition-all ease-in"
    >
      <ambientLight intensity={0.7} />
      <Environment preset="city" />

      <CameraRig>
        <ShirtRotator>
          <Center>
            <Shirt />
          </Center>
        </ShirtRotator>
      </CameraRig>
    </Canvas>
  );
};

export default CanvasModel;
