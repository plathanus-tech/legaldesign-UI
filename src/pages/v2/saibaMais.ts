import type { SaibaMaisDados } from '../fluxo/SaibaMais';

/**
 * Os "Saiba mais" da versão 2, iguais nos dois planos. Vêm do protótipo de fluxo do cliente (Interpreza), com a linguagem ajustada ao
 * projeto ("quem está alugando") e sem as frases que falam de dados ou cláusulas que o nosso fluxo não tem. As bases legais precisam
 * ser validadas com o jurídico.
 *
 * Cada um fica no card (pergunta) a que se refere. Só os que valem para a tela toda ficam no fim dela: `SAIBA_MAIS_DA_PAGINA`.
 */

/** Por pergunta: aparece logo abaixo dela. */
export const SAIBA_MAIS_DA_PERGUNTA: Record<string, SaibaMaisDados> = {
  'va-juros': {
    titulo: 'Atrasos e multas',
    paragrafos: ['Multa e juros precisam estar no contrato. A multa é cobrada uma vez; os juros, por mês de atraso.'],
    baseLegal: 'Código Civil, arts. 395 e 406.',
  },
  'im-matricula': {
    titulo: 'Matrícula e registro',
    paragrafos: ['A matrícula identifica o imóvel com segurança. Com ela, o contrato pode ser registrado no cartório.', 'O registro protege quem está alugando se o imóvel for vendido e garante o seu direito de preferência na compra.'],
    baseLegal: 'Lei 8.245/1991, arts. 8º e 33.',
  },
  'co-util-locatario': {
    titulo: 'Serviços essenciais',
    paragrafos: ['A lei já coloca as contas de consumo (água, esgoto, luz, gás e telefone) a cargo do locatário.', 'Com a conta no nome dele, uma eventual dívida de consumo não fica no nome do proprietário.'],
    baseLegal: 'Lei 8.245/1991, art. 23, VIII.',
  },
  'sa-vistoria': {
    titulo: 'Vistoria de saída',
    paragrafos: ['Na saída, quem está alugando devolve o imóvel como recebeu, salvo o desgaste normal do uso.', 'A vistoria de saída, comparada com a de entrada, mostra o que mudou e quem responde por cada dano.'],
    baseLegal: 'Lei 8.245/1991, art. 23, III.',
  },
  'sa-garantia': {
    titulo: 'Garantia',
    paragrafos: ['O contrato pode ter só uma garantia. Duas ou mais tornam a cláusula nula.'],
    baseLegal: 'Lei 8.245/1991, art. 37, p. único.',
  },
  'sa-caucao': {
    titulo: 'Caução',
    paragrafos: ['A caução em dinheiro não pode passar de 3 meses de aluguel. O valor fica em conta poupança, e o rendimento é de quem está alugando.', 'A caução em bens precisa ser registrada para valer contra terceiros.'],
    baseLegal: 'Lei 8.245/1991, art. 38, §§ 1º e 2º.',
  },
  'ul-canais': {
    titulo: 'Comunicação oficial',
    paragrafos: ['A lei pede aviso por escrito em vários momentos, como na saída de quem está alugando ou na venda do imóvel. O contrato pode combinar que e-mail e WhatsApp valem como escrito.', 'Quem trocar de e-mail ou de número deve avisar a outra parte. Até lá, vale o contato antigo. Guarde as confirmações de envio e de leitura.'],
    baseLegal: 'Lei 8.245/1991, arts. 6º e 27; Código Civil, art. 107.',
  },
  'ul-foro': {
    titulo: 'Foro',
    paragrafos: ['Sem escolha, a ação corre na cidade do imóvel.', 'As partes podem escolher outra cidade, desde que tenha ligação com o domicílio de uma delas ou com o local da obrigação. Uma escolha sem essa ligação pode ser recusada pelo juiz.'],
    baseLegal: 'Lei 8.245/1991, art. 58, II; Código de Processo Civil, art. 63, §§ 1º e 5º (Lei 14.879/2024).',
  },
  'ul-arb': {
    titulo: 'Arbitragem',
    paragrafos: ['Na arbitragem, um árbitro escolhido pela câmara decide o conflito. A decisão tem a mesma força de uma sentença e, em regra, não cabe recurso.', 'Atos de força, como o despejo forçado e a penhora de bens, continuam com o juiz. O foro escolhido antes vale para isso.'],
    baseLegal: 'Lei 9.307/1996, arts. 4º, § 2º, 18 e 31.',
  },
};

/** Por página (chave `etapa/pagina`): aparece no fim da tela, só quando o assunto é da tela toda. */
export const SAIBA_MAIS_DA_PAGINA: Record<string, SaibaMaisDados> = {
  'partes/imobiliaria': {
    titulo: 'Intermediação',
    paragrafos: ['O corretor ou a imobiliária registrados no CRECI atuam na aproximação entre proprietário e locatário e podem auxiliar no envio de boletos, avisos e guias.'],
    baseLegal: 'Código Civil, arts. 722 a 729; Lei 6.530/1978.',
  },
  'valores/aluguel': {
    titulo: 'Aluguel',
    paragrafos: ['O valor do aluguel é livre. É proibido fixá-lo em moeda estrangeira ou ligá-lo ao câmbio ou ao salário mínimo.', 'O reajuste só pode acontecer uma vez a cada 12 meses.'],
    baseLegal: 'Lei 8.245/1991, art. 17; Lei 10.192/2001, art. 2º, § 1º.',
  },
  'valores/condominio': {
    titulo: 'Condomínio',
    paragrafos: ['As despesas do dia a dia são de quem está alugando, desde que o condomínio comprove o orçamento e o rateio mensal.', 'Obras, reformas e fundo de reserva são do proprietário.'],
    baseLegal: 'Lei 8.245/1991, art. 22, X e p. único; art. 23, XII, §§ 1º e 2º.',
  },
  'valores/atraso': {
    titulo: 'Sanções contratuais',
    paragrafos: ['Se a multa for exagerada, o juiz pode reduzi-la.'],
    baseLegal: 'Código Civil, art. 413.',
  },
  'ultimos/pontos': {
    titulo: 'Testemunhas',
    paragrafos: ['Com a assinatura de 2 testemunhas, o contrato pode ser cobrado direto na execução, sem processo para provar a dívida.', 'Se o contrato for assinado eletronicamente, com integridade conferida pelo provedor, a lei dispensa as testemunhas. Mesmo assim, elas reforçam a prova da assinatura.'],
    baseLegal: 'Código de Processo Civil, art. 784, III e § 4º.',
  },
};

/** Dentro do formulário de cada parte (aparecem sob o card ou o bloco a que se referem). */
export const SAIBA_MAIS_DAS_PARTES: Record<string, Record<string, SaibaMaisDados>> = {
  locador: {
    idade: {
      titulo: 'Idade do proprietário',
      paragrafos: ['Quem tem menos de 16 anos é representado: o representante legal assina por ele.', 'Com 16 ou 17 anos, ele é assistido: assina junto com o representante legal.', 'Se ele tiver 16 ou 17 anos e for emancipado, escolha Maior de 18 anos: a lei o trata como adulto.'],
      baseLegal: 'Código Civil, arts. 3º, 4º, I, 5º, p. único, e 1.690.',
    },
    representante: {
      titulo: 'Representante legal',
      paragrafos: ['Mãe e pai decidem juntos sobre os bens do filho. Se os dois têm o poder familiar, o ideal é que os dois assinem.', 'O tutor é nomeado pelo juiz quando o menor não tem pais com poder familiar.'],
      baseLegal: 'Código Civil, arts. 1.634, VII, 1.690 e 1.747, I.',
    },
    endereco: {
      titulo: 'Endereço',
      paragrafos: ['Os dados de qualificação completos garantem validade jurídica para notificações, cobranças e eventual registro do contrato.'],
      baseLegal: 'Lei 8.245/1991, art. 3º e art. 58.',
    },
    conjuge: {
      titulo: 'Cônjuge anuente',
      paragrafos: ['Quando o contrato dura 10 anos (120 meses) ou mais, quem é casado(a) ou vive em união estável precisa da concordância do cônjuge. Ele assina como anuente: autoriza o contrato, mas não é proprietário nem quem está alugando.', 'Na comunhão universal de bens, o cônjuge também é proprietário e entra como outra pessoa do contrato, com todos os dados. Sem a concordância, o cônjuge não é obrigado a respeitar o prazo que passar de 10 anos.'],
      baseLegal: 'Lei 8.245/1991, art. 3º, caput e parágrafo único.',
    },
    conjugeOpcional: {
      titulo: 'Cônjuge anuente',
      paragrafos: ['O cônjuge anuente é quem concorda com o contrato, sem ser proprietário nem quem está alugando. A lei só exige essa concordância quando o contrato dura 10 anos (120 meses) ou mais. Como o prazo deste contrato é menor, informar os dados dele é opcional.', 'Se preferir, você pode preencher agora: o contrato já sai com a autorização prevista, e você evita ter de voltar se o prazo mudar.'],
      baseLegal: 'Lei 8.245/1991, art. 3º, caput e parágrafo único.',
    },
    conjugeParte: {
      titulo: 'Cônjuge em comunhão universal',
      paragrafos: ['Na comunhão universal, os bens de quem é casado(a) pertencem aos dois. Por isso, o cônjuge também é proprietário, e entra no contrato como outra pessoa, com todos os dados.', 'A ficha já vem como pessoa, com o estado civil e o endereço da primeira pessoa. Você pode alterar o endereço, e ela não pode ser removida enquanto o regime for esse.'],
      baseLegal: 'Código Civil, arts. 1.667 a 1.671.',
    },
    adicionar: {
      titulo: 'Mais de um proprietário',
      paragrafos: ['Confira a matrícula do imóvel: se ela tiver mais de um proprietário, todos precisam estar no contrato. Adicione cada um aqui; pode ser o cônjuge ou qualquer outra pessoa.', 'Quando o imóvel tem mais de um dono, a assinatura de todos evita que o contrato seja questionado depois.'],
      baseLegal: 'Código Civil, arts. 1.314 e 1.323.',
    },
  },
  locatario: {
    conjuge: {
      titulo: 'Cônjuge anuente',
      paragrafos: ['Quando o contrato dura 10 anos (120 meses) ou mais, quem é casado(a) ou vive em união estável precisa da concordância do cônjuge. Ele assina como anuente: autoriza o contrato, mas não é quem está alugando.', 'Na comunhão universal de bens, o cônjuge também é quem está alugando e entra como outra pessoa do contrato, com todos os dados. Sem a concordância, o cônjuge não é obrigado a respeitar o prazo que passar de 10 anos.'],
      baseLegal: 'Lei 8.245/1991, art. 3º, caput e parágrafo único.',
    },
    conjugeOpcional: {
      titulo: 'Cônjuge anuente',
      paragrafos: ['O cônjuge anuente é quem concorda com o contrato, sem ser quem está alugando. A lei só exige essa concordância quando o contrato dura 10 anos (120 meses) ou mais. Como o prazo deste contrato é menor, informar os dados dele é opcional.', 'Se preferir, você pode preencher agora: o contrato já sai com a autorização prevista, e você evita ter de voltar se o prazo mudar.'],
      baseLegal: 'Lei 8.245/1991, art. 3º, caput e parágrafo único.',
    },
    conjugeParte: {
      titulo: 'Cônjuge em comunhão universal',
      paragrafos: ['Na comunhão universal, os bens de quem é casado(a) pertencem aos dois. Por isso, o cônjuge também é quem está alugando, e entra no contrato como outra pessoa, com todos os dados.', 'A ficha já vem como pessoa, com o estado civil e o endereço da primeira pessoa. Você pode alterar o endereço, e ela não pode ser removida enquanto o regime for esse.'],
      baseLegal: 'Código Civil, arts. 1.667 a 1.671.',
    },
    adicionar: {
      titulo: 'Mais de uma pessoa alugando',
      paragrafos: ['Se mais de uma pessoa vai alugar o imóvel, adicione cada uma aqui: todas assinam o contrato.', 'A escolha logo abaixo define se cada pessoa responde pelo valor total ou só pela sua parte. A responsabilidade pelo total só existe quando o contrato ou a lei a preveem.'],
      baseLegal: 'Código Civil, arts. 264 e 265.',
    },
    endereco: {
      titulo: 'Endereço',
      paragrafos: ['O endereço atual de quem está alugando serve para a qualificação inicial. Depois da entrega das chaves, as comunicações seguem para o imóvel alugado.'],
      baseLegal: 'Lei 8.245/1991, art. 3º e art. 58.',
    },
  },
};

/** As três perguntas rápidas do começo ("Que contrato é este?"). */
export const SAIBA_MAIS_ANTES: Record<'uso' | 'condominio' | 'prazoMoradia' | 'prazoTemporada', SaibaMaisDados> = {
  uso: {
    titulo: 'Uso do imóvel',
    paragrafos: ['A lei tem regras próprias para cada uso.', 'Moradia: regras de prazo e retomada dos arts. 46 e 47.', 'Temporada: até 90 dias, para lazer, estudo, tratamento ou obras na casa de quem está alugando. O aluguel pode ser cobrado adiantado.'],
    baseLegal: 'Lei 8.245/1991, arts. 46 a 57.',
  },
  condominio: {
    titulo: 'Condomínio',
    paragrafos: ['Despesas do dia a dia do condomínio são de quem está alugando. Obras e fundo de reserva são do proprietário.', 'Com condomínio, o contrato precisa dizer como essas despesas serão cobradas.'],
    baseLegal: 'Lei 8.245/1991, art. 22, X e p. único; art. 23, XII e § 1º.',
  },
  prazoMoradia: {
    titulo: 'Prazo',
    paragrafos: ['O prazo é livre. Ele define as regras do fim do contrato:', '30 meses ou mais: no fim, o proprietário pode pedir o imóvel de volta, sem dar motivo, com aviso de 30 dias.', 'Menos de 30 meses: o contrato continua sem prazo, e o proprietário só retoma nos casos que a lei lista.', '10 anos ou mais: o cônjuge do proprietário precisa concordar. Sem isso, ele não é obrigado a respeitar o prazo que passar de 10 anos.'],
    baseLegal: 'Lei 8.245/1991, arts. 3º, 46 e 47.',
  },
  prazoTemporada: {
    titulo: 'Prazo',
    paragrafos: ['A locação por temporada vale por até 90 dias.', 'O aluguel e os encargos podem ser cobrados de forma antecipada.'],
    baseLegal: 'Lei 8.245/1991, arts. 48 e 49.',
  },
};
