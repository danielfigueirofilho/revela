import type { Categoria } from '@revela/core';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { IconeDaCategoria, Livro } from '../icones';
import { base, cor, espaco, fonte, raio, tipo } from '../tema';

const NOMES: Record<Categoria, string> = {
  pessoa: 'Pessoa',
  lugar: 'Lugar',
  coisa: 'Coisa',
  evento: 'Evento',
};

/** A etiqueta azul da categoria da carta ("PESSOA"). */
export function EtiquetaDaCategoria({ categoria }: { categoria: Categoria }) {
  return (
    <View style={styles.categoria}>
      <IconeDaCategoria categoria={categoria} tamanho={15} />
      <Text style={styles.textoDaCategoria}>{NOMES[categoria]}</Text>
    </View>
  );
}

/** A pílula dourada de destaque ("★ VALE 8 CASAS", "Jz 13–16"). */
export function Pilula({
  children,
  icone,
  grande = false,
}: {
  children: ReactNode;
  icone?: ReactNode;
  grande?: boolean;
}) {
  return (
    <View style={[styles.pilula, grande && styles.pilulaGrande]}>
      {icone}
      <Text style={[styles.textoDaPilula, grande && styles.textoDaPilulaGrande]}>{children}</Text>
    </View>
  );
}

/** A referência bíblica, numa pílula dourada com o livro aberto. Nunca o texto (ADR 0001). */
export function Referencia({ referencia }: { referencia: string }) {
  return (
    <Pilula grande icone={<Livro tamanho={18} />}>
      {referencia}
    </Pilula>
  );
}

const styles = StyleSheet.create({
  categoria: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: espaco.medio,
    borderRadius: raio.pequeno,
    backgroundColor: cor.categoria,
  },
  textoDaCategoria: { ...tipo.rotulo, color: cor.superficie },
  pilula: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: raio.pilula,
    backgroundColor: cor.ouro,
    ...base(cor.ouroEscuro, 3),
  },
  pilulaGrande: { paddingVertical: espaco.pequeno, paddingHorizontal: espaco.grande },
  textoDaPilula: {
    fontFamily: fonte.displayPreta,
    fontSize: 15,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
    color: cor.texto,
  },
  textoDaPilulaGrande: { fontSize: 18, textTransform: 'none', letterSpacing: 0 },
});
