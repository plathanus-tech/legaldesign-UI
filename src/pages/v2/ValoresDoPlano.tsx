import { useRef, useState } from 'react';
import { Info } from 'lucide-react';
import { Button, Popover } from '../../index';
import { valoresDoPlano, type PlanoId } from './planos';
import estilos from './ValoresDoPlano.module.css';

/**
 * Botão de informação ao lado do preço inicial do plano: abre um painel com o valor de cada estilo do contrato (Clássico, Moderno e
 * Minimalista). Assim o card fica limpo e quem quer comparar vê os três valores sem sair da tela. Abre por clique, toque ou teclado;
 * fecha com Esc ou ao clicar fora.
 */
export function ValoresDoPlano({ plano, nome }: { plano: PlanoId; nome: string }) {
  const ancora = useRef<HTMLSpanElement>(null);
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <span ref={ancora} className={estilos.ancora}>
        <Button variant="ghost" size="sm" iconOnly iconLeft={<Info size={16} />} aria-label={`Ver o valor de cada estilo do ${nome}`} aria-expanded={aberto} onClick={() => setAberto(a => !a)} />
      </span>
      <Popover open={aberto} onClose={() => setAberto(false)} anchorRef={ancora} label={`Valor de cada estilo do ${nome}`} align="start">
        <div className={estilos.painel}>
          <p className={estilos.titulo}>Valor de cada estilo</p>
          <dl className={estilos.lista}>
            {valoresDoPlano(plano).map(v => (
              <div key={v.rotulo} className={estilos.linha}>
                <dt>{v.rotulo}</dt>
                <dd>{v.valor}</dd>
              </div>
            ))}
          </dl>
          <p className={estilos.ajuda}>Você escolhe o estilo na etapa de estilo e pagamento</p>
        </div>
      </Popover>
    </>
  );
}
