import React from 'react';
import {Composition} from 'remotion';
import {Pantalla, FIN_PA} from './pantalla/Pantalla';
export const RootPan: React.FC = () => (
  <Composition id="pantalla" component={Pantalla} durationInFrames={Math.round(FIN_PA*30)} fps={30} width={1080} height={1920} />
);
