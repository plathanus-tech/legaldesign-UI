import { irParaSecaoV2, proximaTela, sairDoFluxoV2, telaAnterior, voltarAoResumoV2, type ChaveDaTela } from './navegarV2';

/** Os botões de uma tela da versão 2 (sair, voltar, seguir, índice e "Salvar e voltar ao resumo"), prontos para espalhar nas props. */
export const passosV2 = (chave: ChaveDaTela, resumo: ChaveDaTela) => ({
  onSair: sairDoFluxoV2,
  onVoltar: () => telaAnterior(chave),
  onSeguinte: () => proximaTela(chave),
  onIrParaSecao: irParaSecaoV2,
  onVoltarAoResumo: () => voltarAoResumoV2(resumo),
});
