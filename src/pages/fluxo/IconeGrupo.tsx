import { Banknote, Building, Building2, DoorOpen, FileText, Flag, Hammer, Handshake, House, Landmark, Mail, Percent, PenLine, Scale, ShieldCheck, User, Users, type LucideIcon } from 'lucide-react';

/** Um ícone para cada assunto do contrato, usado no resumo ao lado do formulário e na tela de revisão. */
const ICONES: Record<string, LucideIcon> = {
  imovel: House,
  pessoas: Users,
  valores: Banknote,
  convivencia: Handshake,
  reparos: Hammer,
  saida: ShieldCheck,
  padrao: FileText,
  // versão 2: as etapas e as páginas de cada uma
  'v2-partes': Users, 'v2-imovel': House, 'v2-valores': Banknote, 'v2-ultimos': Flag,
  'v2-locador': User, 'v2-locatario': Users, 'v2-imobiliaria': Building2,
  'v2-sobre': House, 'v2-usando': Hammer, 'v2-saindo': DoorOpen,
  'v2-aluguel': Banknote, 'v2-condominio': Building, 'v2-garantias': ShieldCheck, 'v2-atraso': Percent, 'v2-correcao': Percent,
  'v2-comunicacao': Mail, 'v2-foro': Landmark, 'v2-arbitragem': Scale, 'v2-testemunhas': PenLine,
};

/** Ícone decorativo do assunto (o nome do assunto sempre aparece em texto ao lado). */
export function IconeGrupo({ id, size = 16, className }: { id: string; size?: number; className?: string }) {
  const Icone = ICONES[id] ?? FileText;
  return <Icone size={size} aria-hidden="true" className={className} />;
}
