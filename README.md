
<p align="center">
  <img src="assets/logo.png" width="300" alt="RIObeirinhos">
</p>

<h1 align="center">RIObeirinhos</h1>

<p align="center">
  Tecnologia a favor do nosso rio.
</p>

## Sobre o projeto

O RIObeirinhos é um projeto acadêmico desenvolvido por estudantes de Ciência da Computação da CESAR School, com foco no monitoramento da qualidade da água do Rio Capibaribe, em Recife, Pernambuco.

A proposta integra sensores ambientais, análise de dados e participação cidadã, buscando tornar as informações sobre o rio mais acessíveis à população.

## Objetivos

- Monitorar parâmetros da qualidade da água.
- Identificar possíveis alterações ambientais.
- Facilitar o acesso da população aos dados.
- Incentivar a participação cidadã.
- Promover a conscientização ambiental.

## Funcionalidades

| Funcionalidade | Status |
|---|---|
| Página inicial responsiva | Implementada |
| Monitoramento interativo | Dados simulados |
| Mapa interativo | Implementado |
| Alertas por prioridade | Dados simulados |
| Registro de ocorrências | Armazenamento local |
| Anexo de fotografias | Implementado |
| Geolocalização | Implementada |
| Educação ambiental | Implementada |
| Integração com sensores | Em desenvolvimento |
| Mapa de calor | Planejado |
| Análise por mediana móvel | Planejada |
| Banco de dados compartilhado | Planejado |

## Tecnologias utilizadas

### Front-end

- HTML5
- CSS3
- JavaScript
- CSS Grid
- Flexbox

### Recursos e bibliotecas

- Leaflet
- OpenStreetMap
- Geolocation API
- FileReader API
- LocalStorage

### Hardware

- Arduino Uno R3
- Sensor de temperatura DS18B20
- Sensor de pH
- Sensor de turbidez
- Sensor TDS

## Arquitetura proposta

A estação de monitoramento será instalada na margem do rio, utilizando uma bomba para conduzir a água até uma câmara de medição.

Fluxo de funcionamento:

1. Coleta da água.
2. Medição dos parâmetros pelos sensores.
3. Processamento das informações.
4. Análise dos dados e identificação de alterações.
5. Disponibilização dos resultados na plataforma.

A proposta prevê ciclos de monitoramento de 30 minutos e análise dos dados por meio de uma mediana móvel.

## Parâmetros monitorados

| Parâmetro | Finalidade |
|---|---|
| Temperatura | Acompanhar alterações térmicas |
| pH | Avaliar a acidez ou alcalinidade |
| Turbidez | Avaliar a presença de partículas em suspensão |
| Condutividade | Avaliar a capacidade de condução elétrica da água |

## Diferenciais

- O cidadão como sensor ambiental.
- Informações apresentadas em linguagem acessível.
- Integração entre hardware e software.
- Monitoramento baseado em dados.
- Participação e conscientização da comunidade.

## Estrutura do projeto

```text
RIObeirinhos/
├── assets/
│   └── logo.png
├── index.html
├── monitoramento.html
├── mapa.html
├── alertas.html
├── denunciar.html
├── ajudar.html
├── sobre.html
├── style.css
├── script.js
├── dados.js
└── README.md
```

## Como executar localmente

1. Clone este repositório.
2. Abra a pasta do projeto no Visual Studio Code.
3. Utilize a extensão Live Server.
4. Abra o arquivo index.html no navegador.

A conexão com a internet é necessária para carregar o mapa interativo.

## Próximas etapas

- Integração com os sensores físicos.
- Definição dos pontos de monitoramento.
- Implementação do mapa de calor.
- Desenvolvimento do algoritmo de detecção de alterações.
- Implementação de um banco de dados.
- Centralização das ocorrências registradas pela população.
- Validação das medições e dos alertas.

## Aviso

O RIObeirinhos é um protótipo acadêmico em desenvolvimento.

Os dados ambientais apresentados nesta versão são simulados e não devem ser utilizados para determinar se a água é própria para consumo ou banho.

As ocorrências registradas são armazenadas localmente no navegador e não são encaminhadas aos órgãos ambientais.

## Desenvolvimento

Projeto acadêmico — Ciência da Computação

CESAR School

Recife, Pernambuco — 2026
