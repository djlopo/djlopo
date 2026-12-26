import React from 'react';
import {Composition} from 'remotion';
import {Sagrada, FIN_SAG} from './sagrada/Sagrada';
export const RootSagrada: React.FC = () => (
  <Composition id="sagrada" component={Sagrada} durationInFrames={Math.round(FIN_SAG*30)} fps={30} width={1080} height={1920} />
);
