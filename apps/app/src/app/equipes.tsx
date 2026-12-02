import {
  CORES,
  MAXIMO_DE_EQUIPES,
  MINIMO_DE_EQUIPES,
  equipesValidas,
  nomePadrao,
  type Cor,
  type EquipePreparada,
} from '@revela/core';
import { cartas, casasEspeciais } from '@revela/content';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Botao } from '../partida/Botao';
import { CORES_NA_TELA } from '../partida/cores';
import { usePartida } from '../partida/usePartida';

/**
 * Preparação da partida: de 2 a 4 equipes, cada uma com uma cor que nenhuma
 * outra usa e o nome padrão "Equipe <Cor>", que pode ser editado. A ordem da
 * lista é a ordem da partida e não muda depois do início.
 */
export default function Equipes() {
  const despachar = usePartida((p) => p.despachar);
  const [equipes, setEquipes] = useState<EquipePreparada[]>([{ cor: 'azul' }, { cor: 'vermelha' }]);

  const coresLivres = CORES.filter((cor) => !equipes.some((equipe) => equipe.cor === cor));

  function alterar(indice: number, mudanca: Partial<EquipePreparada>) {
    setEquipes((atuais) => atuais.map((e, i) => (i === indice ? { ...e, ...mudanca } : e)));
  }

  function adicionar() {
    const cor = coresLivres[0];
    if (cor) setEquipes((atuais) => [...atuais, { cor }]);
  }

  function remover(indice: number) {
    setEquipes((atuais) => atuais.filter((_, i) => i !== indice));
  }

  function subir(indice: number) {
    setEquipes((atuais) => {
      const acima = atuais[indice - 1];
      const atual = atuais[indice];
      if (!acima || !atual) return atuais;
      const novas = [...atuais];
      novas[indice - 1] = atual;
      novas[indice] = acima;
      return novas;
    });
  }

  function iniciarPartida() {
    // Uma semente nova por partida: cada partida sorteia as cartas numa ordem diferente.
    const semente = Math.floor(Math.random() * 2 ** 31);
    despachar({ tipo: 'iniciarPartida', equipes, cartas, semente, casasEspeciais });
    router.replace('/passe');
  }

  return (
    <ScrollView contentContainerStyle={styles.tela}>
      <Text style={styles.titulo}>Equipes</Text>
      <Text style={styles.ajuda}>
        A ordem abaixo é a ordem da partida e não muda depois do início.
      </Text>

      {equipes.map((equipe, indice) => (
        <View key={equipe.cor} style={styles.equipe}>
          <View style={styles.linha}>
            <Text style={styles.ordem}>{indice + 1}º</Text>
            <TextInput
              style={styles.nome}
              value={equipe.nome ?? ''}
              placeholder={nomePadrao(equipe.cor)}
              placeholderTextColor="#8c7560"
              onChangeText={(nome) => alterar(indice, { nome })}
              accessibilityLabel={`Nome da ${indice + 1}ª equipe`}
            />
            {indice > 0 && (
              <Acao rotulo="↑" descricao="Subir na ordem" onPress={() => subir(indice)} />
            )}
            {equipes.length > MINIMO_DE_EQUIPES && (
              <Acao rotulo="✕" descricao="Remover equipe" onPress={() => remover(indice)} />
            )}
          </View>
          <View style={styles.linha}>
            {[equipe.cor, ...coresLivres].map((cor) => (
              <Amostra
                key={cor}
                cor={cor}
                escolhida={cor === equipe.cor}
                onPress={() => alterar(indice, { cor })}
              />
            ))}
          </View>
        </View>
      ))}

      {equipes.length < MAXIMO_DE_EQUIPES && (
        <Botao titulo="Adicionar equipe" variante="secundario" onPress={adicionar} />
      )}
      {equipesValidas(equipes) && <Botao titulo="Começar partida" onPress={iniciarPartida} />}
    </ScrollView>
  );
}

function Amostra({
  cor,
  escolhida,
  onPress,
}: {
  cor: Cor;
  escolhida: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: escolhida }}
      accessibilityLabel={nomePadrao(cor).replace('Equipe', 'Cor')}
      onPress={onPress}
      style={[
        styles.amostra,
        { backgroundColor: CORES_NA_TELA[cor] },
        escolhida && styles.amostraEscolhida,
      ]}
    />
  );
}

function Acao({
  rotulo,
  descricao,
  onPress,
}: {
  rotulo: string;
  descricao: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={descricao}
      onPress={onPress}
      style={styles.acao}
    >
      <Text style={styles.acaoTexto}>{rotulo}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tela: {
    padding: 24,
    gap: 16,
  },
  titulo: {
    fontSize: 26,
    fontWeight: '700',
    color: '#3b2412',
  },
  ajuda: {
    fontSize: 16,
    color: '#6b4a2f',
  },
  equipe: {
    gap: 12,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f3e8d4',
  },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ordem: {
    fontSize: 18,
    fontWeight: '700',
    color: '#8a4b1f',
  },
  nome: {
    flex: 1,
    fontSize: 18,
    color: '#3b2412',
    paddingVertical: 8,
    borderBottomWidth: 2,
    borderBottomColor: '#c9a77c',
  },
  amostra: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  amostraEscolhida: {
    borderWidth: 4,
    borderColor: '#3b2412',
  },
  acao: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  acaoTexto: {
    fontSize: 20,
    color: '#8a4b1f',
  },
});
