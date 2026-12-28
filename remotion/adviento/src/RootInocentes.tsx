import React from 'react';
import {Composition} from 'remotion';
import {Inocentes, FIN_INO} from './inocentes/Inocentes';
export const RootInocentes: React.FC = () => (
  <Composition id="inocentes" component={Inocentes} durationInFrames={Math.round(FIN_INO*30)} fps={30} width={1080} height={1920} />
);
