import React from "react";
import { Composition } from "remotion";
import { RitoVela3, FIN_R3 } from "./RitoVela3";

export const RootRito3: React.FC = () => (
  <Composition id="RitoVela3" component={RitoVela3} durationInFrames={Math.round((FIN_R3 + 0.3) * 30)} fps={30} width={1080} height={1920} />
);
