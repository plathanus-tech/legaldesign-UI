import { Button } from '../../index';
import { lerRespostas, type DadosLocador, type ParteResp } from '../fluxo/respostas';
import { irParaSecaoV2 } from './navegarV2';
import estilos from './ContatosInformados.module.css';

interface Linha { chave: string; quem: string; nome: string; email: string; celular: string; foco: string; representante: boolean }

/** As pessoas de uma parte (a primeira, a segunda e as demais), com o nome da parte como aparece lá atrás: "Locador" e "Locatário". */
function linhasDaParte(parte: ParteResp | undefined, titulo: string, prefixo: string): Linha[] {
  if (!parte) return [];
  const pessoas: DadosLocador[] = [parte.principal, ...(parte.maisDeUm === true ? [parte.segundo, ...(parte.outros ?? [])] : [])];
  return pessoas.map((d, i) => ({
    chave: `${prefixo}-${i}`,
    quem: pessoas.length > 1 ? `${titulo} ${i + 1}` : titulo,
    nome: d.nome.trim(),
    email: (d.email ?? '').trim(),
    celular: (d.celular ?? '').trim(),
    foco: `${prefixo}${i === 0 ? '' : i + 1}-contato`,
    representante: d.idade === 'menor',
  }));
}

/**
 * Logo abaixo dos canais de comunicação oficial: mostra o e-mail e/ou o celular (WhatsApp) já informados do locador e do locatário,
 * conforme os canais marcados, com um link para ir corrigir na página da pessoa. Só aparece com pelo menos um canal marcado.
 */
export function ContatosInformados({ canais }: { canais: string }) {
  const marcados = canais.split(',').filter(Boolean);
  if (marcados.length === 0) return null;
  const email = marcados.includes('email');
  const whatsapp = marcados.includes('whatsapp');
  const r = lerRespostas();
  const linhas = [...linhasDaParte(r.locador, 'Locador', 'dono'), ...linhasDaParte(r.locatario, 'Locatário', 'inq')];
  if (linhas.length === 0) return null;
  return (
    <div className={estilos.raiz}>
      <p className={estilos.titulo}>Contatos que você já informou</p>
      <ul className={estilos.lista}>
        {linhas.map(l => (
          <li key={l.chave} className={estilos.linha}>
            <div className={estilos.texto}>
              <p className={estilos.quem}>{l.quem}{l.nome ? ` · ${l.nome.split(/\s+/)[0]}` : ''}{l.representante ? ' (representante legal)' : ''}</p>
              {email && <p className={estilos.dado}>E-mail: {l.email || 'não informado'}</p>}
              {whatsapp && <p className={estilos.dado}>WhatsApp: {l.celular || 'não informado'}</p>}
            </div>
            <Button variant="ghost" size="sm" onClick={() => irParaSecaoV2('partes', l.foco)}>Corrigir</Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
