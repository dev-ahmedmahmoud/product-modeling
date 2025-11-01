"use client";

import { Canvas, Customizer, Landing } from "@/features";

const HomeClient: React.FC = () => {
  return (
    <main className="app transition-all ease-in">
      <Landing />
      <Customizer />
      <Canvas />
    </main>
  );
};

export default HomeClient;
