import { Check } from 'lucide-react';
import { Button } from '../../index';
import { ATUALIZADO_EM_PADRAO } from '../Apresentacao/content';
import { aPartirDe, PLANOS, type Plano, type PlanoId } from './planos';
import estilos from './PlanosV2.module.css';
import { ValoresDoPlano } from './ValoresDoPlano';

export interface PlanosV2Props {
  /** A pessoa escolheu um plano: segue para o preenchimento. */
  onEscolher?: (plano: PlanoId) => void;
  atualizadoEm?: string | null;
  atualizacao?: string | null;
}

/** Um plano: a linha de identificação, o nome, a frase que o define, o que ele tem, o preço inicial e a escolha. */
function PlanoCard({ plano, onEscolher }: { plano: Plano; onEscolher?: (plano: PlanoId) => void }) {
  return (
    <article className={estilos.card} aria-labelledby={`plano-${plano.id}`}>
      <header className={estilos.topo}>
        <p className={estilos.eixo}>{plano.eixo}</p>
        <h3 id={`plano-${plano.id}`} className={estilos.nome}>{plano.nome}</h3>
        <p className={estilos.descricao}>{plano.descricao}</p>
      </header>

      <ul className={estilos.beneficios}>
        {plano.beneficios.map(b => (
          <li key={b}>
            <Check size={16} aria-hidden="true" />
            <span>{b}</span>
          </li>
        ))}
      </ul>

      <div className={estilos.decisao}>
        <p className={estilos.preco}>
          <span className={estilos.precoRotulo}>A partir de</span>
          <span className={estilos.valorComInfo}>
            <span className={estilos.precoValor}>{aPartirDe(plano.id)}</span>
            <ValoresDoPlano plano={plano.id} nome={plano.nome} />
          </span>
        </p>
        <p className={estilos.estilos}>Três opções de estilo visual</p>
        <Button onClick={() => onEscolher?.(plano.id)}>Escolher {plano.nome}</Button>
      </div>
    </article>
  );
}

/**
 * A escolha do plano, na tela inicial da versão 2: dois cards lado a lado, com a mesma estrutura (identificação, nome, frase, benefícios,
 * preço inicial e botão), para a pessoa comparar de relance. Os dois têm o mesmo visual: sem bordas nem fundos de cor. Os preços de cada estilo
 * ficam para a etapa de estilo e pagamento. A data de atualização do modelo e a base legal ficam abaixo, num só lugar, para os dois.
 * Os benefícios levam um check na cor da marca. Sem ilustração nos cards. Empilham no celular.
 */
export function PlanosV2({ onEscolher, atualizadoEm = ATUALIZADO_EM_PADRAO, atualizacao = null }: PlanosV2Props) {
  return (
    <div className={estilos.planos} id="planos">
      <header className={estilos.cabecalho}>
        <h2 className={estilos.h2}>Escolha o contrato que combina com a sua locação</h2>
        <p className={estilos.lead}>A mesma clareza, com o nível de personalização que você precisa.</p>
      </header>

      <div className={estilos.grade}>
        {PLANOS.map(p => <PlanoCard key={p.id} plano={p} onEscolher={onEscolher} />)}
      </div>

      <footer className={estilos.rodape}>
        <p className={estilos.seguranca}><Check size={16} aria-hidden="true" />Você revisa tudo antes de pagar. Sem surpresas.</p>
        {(atualizadoEm || atualizacao) && (
          <p className={estilos.modelo}>
            {atualizadoEm && <span>Última atualização do modelo: <time>{atualizadoEm}</time>. </span>}
            <span>De acordo com a lei e as decisões do STJ.</span>
            {atualizacao && <span className={estilos.nota}>{atualizacao}</span>}
          </p>
        )}
      </footer>
    </div>
  );
}
