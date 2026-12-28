import React from 'react';
import {AbsoluteFill, Composition} from 'remotion';
import {Inocentes, FIN_INO} from './inocentes/Inocentes';
import {Cine} from './cine/Cine';

const InocentesCine: React.FC = () => (
  <AbsoluteFill>
    <Inocentes />
    <Cine intensidad={1} grain={0.07} vignette={0.55} rays rayX={0.5} grade="calido" />
  </AbsoluteFill>
);

export const RootInocentesCine: React.FC = () => (
  <Composition id="inocentes-cine" component={InocentesCine} durationInFrames={Math.round(FIN_INO*30)} fps={30} width={1080} height={1920} />
);
