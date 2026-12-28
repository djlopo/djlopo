import React from 'react';
import {Composition} from 'remotion';
import {InocentesFoto, FIN_FOTO} from './inocentes-foto/InocentesFoto';
export const RootInocentesFoto: React.FC = () => (
  <Composition id="inocentes-foto" component={InocentesFoto} durationInFrames={Math.round(FIN_FOTO*30)} fps={30} width={1080} height={1920} />
);
