import React from 'react';
import {Composition} from 'remotion';
import {Logo, LogoHoriz, PostA, PostB, Verso, Lectio, SantoAndres, SantoInmaculada} from './marca/Slides';

const LogoTrans: React.FC = () => <Logo plain />;

export const RootMarca: React.FC = () => (
  <>
    <Composition id="logo" component={Logo} durationInFrames={1} fps={1} width={1080} height={1080} />
    <Composition id="logoTrans" component={LogoTrans} durationInFrames={1} fps={1} width={1080} height={1080} />
    <Composition id="logoHoriz" component={LogoHoriz} durationInFrames={1} fps={1} width={1600} height={620} />
    <Composition id="postA" component={PostA} durationInFrames={6} fps={1} width={1080} height={1350} />
    <Composition id="postB" component={PostB} durationInFrames={6} fps={1} width={1080} height={1350} />
    <Composition id="verso" component={Verso} durationInFrames={1} fps={1} width={1080} height={1350} />
    <Composition id="santoInmaculada" component={SantoInmaculada} durationInFrames={7} fps={1} width={1080} height={1350} />
    <Composition id="santoAndres" component={SantoAndres} durationInFrames={7} fps={1} width={1080} height={1350} />
    <Composition id="lectio" component={Lectio} durationInFrames={1} fps={1} width={1080} height={1350}
      defaultProps={{
        fecha: "Viernes 27 de noviembre",
        cita: "Evangelio \u00b7 Lucas 21, 29-33",
        verso: "El cielo y la tierra pasar\u00e1n, pero mis palabras no pasar\u00e1n",
        oro: ["palabras"],
        preguntas: [
          "\u00bfQu\u00e9 brotes del Reino s\u00e9 reconocer hoy en mi vida?",
          "\u00bfPongo mi seguridad en lo que pasa o en la Palabra que no pasa?",
          "\u00bfQu\u00e9 se\u00f1al me invita Jes\u00fas a leer en este tiempo?",
        ],
      }}
    />
  </>
);
