import Cena from './components/cena/Cena.tsx';
import Dev from './components/Dev.tsx';
import FimDePartida from './components/FimDePartida.tsx';
import { HudPadrao } from './components/Hud.tsx';
import ListaDeSalas from './components/ListaDeSalas.tsx';
import Sala from './components/Sala.tsx';
import { useTeclado } from './hooks/useTeclado.ts';

export default function App() {
  useTeclado();
  return (
    <>
      <Cena />
      <HudPadrao />
      <ListaDeSalas />
      <Sala />
      <FimDePartida />
      <Dev />
    </>
  );
}
