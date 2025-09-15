'use client';
import React, { useState } from 'react';

type NodeTipo = 'titulo' | 'principio' | 'capitulo' | 'secao' | 'artigo';

type Node = {
  tipo: NodeTipo;
  nome: string;
  filhos?: Node[];
};

export default function Home() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [abertos, setAbertos] = useState<Set<string>>(new Set());

  const cores: Record<NodeTipo, string> = {
    titulo: '#003366',
    principio: '#2a9d8f',
    capitulo: '#6a4c93',
    secao: '#9f7aea',
    artigo: '#347603',
  };

  const clarearCor = (hex: string, nivel: number) => {
    nivel = Math.min(nivel, 3);
    let r = parseInt(hex.slice(1, 3), 16);
    let g = parseInt(hex.slice(3, 5), 16);
    let b = parseInt(hex.slice(5, 7), 16);
    const fator = 0.2 * nivel;
    r = Math.min(255, Math.floor(r + (255 - r) * fator));
    g = Math.min(255, Math.floor(g + (255 - g) * fator));
    b = Math.min(255, Math.floor(b + (255 - b) * fator));
    return `rgb(${r},${g},${b})`;
  };

  const toggleAberto = (key: string) => {
    const nova = new Set(abertos);
    if (nova.has(key)) nova.delete(key);
    else nova.add(key);
    setAbertos(nova);
  };

  const adicionarNode = (path: number[], tipo: NodeTipo) => {
    const nome = prompt(`Digite o nome do ${tipo}:`);
    if (!nome) return;

    setNodes((prev) => {
      const copia = JSON.parse(JSON.stringify(prev)) as Node[];
      let node: any = copia;
      for (let i of path) node = node[i].filhos!;
      node.push({ tipo, nome, filhos: [] });
      return copia;
    });
  };

  const removerNode = (path: number[]) => {
    setNodes((prev) => {
      const copia = JSON.parse(JSON.stringify(prev)) as Node[];
      if (path.length === 1) copia.splice(path[0], 1);
      else {
        let node: any = copia;
        for (let i = 0; i < path.length - 1; i++) node = node[path[i]].filhos!;
        node.splice(path[path.length - 1], 1);
      }
      return copia;
    });
  };

  const editarNode = (path: number[]) => {
    setNodes((prev) => {
      const copia = JSON.parse(JSON.stringify(prev)) as Node[];
      let node: any = copia;
      for (let i = 0; i < path.length - 1; i++) node = node[path[i]].filhos!;
      const idx = path[path.length - 1];
      const novoNome = prompt('Digite novo nome:', node[idx].nome);
      if (novoNome) node[idx].nome = novoNome;
      return copia;
    });
  };

  const renderNode = (
    lista: Node[],
    path: number[] = [],
    nivel: number = 0
  ) => {
    return lista.map((n, idx) => {
      const key = [...path, idx].join('-');
      const isAberto = abertos.has(key);
      const corAtual =
        n.tipo === 'titulo' ? clarearCor(cores[n.tipo], nivel) : cores[n.tipo];

      return (
        <div
          key={key}
          style={{ marginLeft: `${nivel * 20}px`, marginTop: '5px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <button
              onClick={() => toggleAberto(key)}
              style={{
                flex: 1,
                textAlign: 'left',
                padding: '5px 10px',
                borderRadius: '5px',
                border: 'none',
                backgroundColor: corAtual,
                color: '#fff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span>
                {n.nome.split('\n').map((linha, i) => (
                  <React.Fragment key={i}>
                    {linha}
                    <br />
                  </React.Fragment>
                ))}
              </span>
              <span style={{ fontWeight: 'bold', marginLeft: '10px' }}>
                {isAberto ? 'v' : '>'}
              </span>
            </button>
            <button
              onClick={() => editarNode([...path, idx])}
              style={{ marginLeft: '5px', color: '#007aff' }}
            >
              ✎
            </button>
            <button
              onClick={() => removerNode([...path, idx])}
              style={{ marginLeft: '5px', color: 'red' }}
            >
              X
            </button>
          </div>

          {isAberto && (
            <div style={{ marginLeft: '15px', marginTop: '5px' }}>
              <div style={{ marginBottom: '5px' }}>
                {(
                  [
                    'titulo',
                    'principio',
                    'capitulo',
                    'secao',
                    'artigo',
                  ] as NodeTipo[]
                ).map((tipo) => (
                  <button
                    key={tipo}
                    onClick={() => adicionarNode([...path, idx], tipo)}
                    style={{
                      fontSize: '12px',
                      padding: '3px 6px',
                      margin: '2px',
                      backgroundColor: clarearCor(cores[tipo], nivel + 1),
                      color: '#fff',
                      border: 'none',
                      borderRadius: '3px',
                      cursor: 'pointer',
                    }}
                  >
                    + {tipo}
                  </button>
                ))}
              </div>
              {n.filhos && renderNode(n.filhos, [...path, idx], nivel + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  const baixarJSON = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(nodes, null, 2));
    const link = document.createElement('a');
    link.setAttribute('href', dataStr);
    link.setAttribute('download', 'codigo_penal.json');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const importarJSON = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result as string) as Node[];
          setNodes(data);
        } catch (err) {
          alert('Arquivo inválido');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '20px' }}>
        Criador Dinâmico do Código Penal
      </h1>
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <button
          onClick={() => adicionarNode([], 'titulo')}
          style={{
            padding: '5px 10px',
            backgroundColor: '#003366',
            color: '#fff',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
          }}
        >
          Adicionar Título
        </button>
        <button
          onClick={baixarJSON}
          style={{
            padding: '5px 10px',
            backgroundColor: '#34c759',
            color: '#fff',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
          }}
        >
          Baixar JSON
        </button>
        <button
          onClick={importarJSON}
          style={{
            padding: '5px 10px',
            backgroundColor: '#007aff',
            color: '#fff',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
          }}
        >
          Importar JSON
        </button>
      </div>
      <div>{renderNode(nodes)}</div>
    </div>
  );
}
