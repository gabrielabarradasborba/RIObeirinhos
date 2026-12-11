<p align="center">
  <img src="assets/logo.png" width="300" alt="RIObeirinhos">
</p>

<h1 align="center">RIObeirinhos</h1>

<p align="center">
  Tecnologia a favor do nosso rio.
</p>

## Sobre o projeto

O RIObeirinhos é um projeto acadêmico desenvolvido por
estudantes de Ciência da Computação e Design da CESAR
School, com foco no monitoramento ambiental do Rio
Capibaribe, em Recife, Pernambuco.

O projeto integra sensores ambientais, tecnologia e
participação cidadã para tornar as informações sobre
a qualidade da água mais acessíveis à população.

## Acesse o site

https://gabrielabarradasborba.github.io/RIObeirinhos/

## Objetivos

- Monitorar parâmetros físicos e químicos da água.
- Identificar possíveis alterações ambientais.
- Facilitar o acesso da população às informações.
- Incentivar a participação cidadã.
- Promover a conscientização ambiental.

## Funcionalidades

| Funcionalidade | Status |
|---|---|
| Página inicial responsiva | Implementada |
| Monitoramento em tempo real via USB | Implementado |
| Integração com Arduino | Implementada |
| Classificação experimental da água | Implementada |
| Display LCD | Implementado |
| Mapa interativo | Implementado |
| Registro de ocorrências | Armazenamento local |
| Anexo de fotografias | Implementado |
| Geolocalização | Implementada |
| Educação ambiental | Implementada |
| Alertas por prioridade | Demonstrativos |
| Mapa de calor | Planejado |
| Banco de dados compartilhado | Planejado |

## Tecnologias utilizadas

### Front-end

- HTML5
- CSS3
- JavaScript
- CSS Grid
- Flexbox

### APIs e bibliotecas

- Web Serial API
- Geolocation API
- FileReader API
- LocalStorage
- Leaflet
- OpenStreetMap

### Hardware

- Arduino Uno R3
- Sensor de temperatura DS18B20
- Sensor de pH
- Sensor de turbidez
- Sensor TDS
- Display LCD 16x2 I2C
- Botão de acionamento
- Bomba de água Soma SM-350
- Protoboard
- Mangueiras e reservatórios

### Bibliotecas do Arduino

- Wire
- LiquidCrystal_I2C
- OneWire
- DallasTemperature

## Arquitetura do sistema

O protótipo utiliza uma bomba para conduzir a água
até as câmaras de medição.

Os sensores realizam leituras dos parâmetros físicos
e químicos. O Arduino processa os resultados,
apresenta uma classificação experimental no LCD
e envia os dados ao site por comunicação serial USB.

```mermaid
flowchart TD
    A[Reservatorio de agua] --> B[Bomba]
    B --> C[Camaras de medicao]
    C --> D[Sensores]
    D --> E[Arduino Uno]
    E --> F[Display LCD]
    E -->|JSON via USB| G[Web Serial API]
    G --> H[Site RIObeirinhos]
```

Os sensores de pH e TDS foram posicionados em
recipientes separados para reduzir a interferência
elétrica observada durante os testes.

## Parâmetros monitorados

| Parâmetro | Unidade | Finalidade |
|---|---|---|
| Temperatura | °C | Acompanhar alterações térmicas |
| pH | Escala de pH | Avaliar acidez e alcalinidade |
| Turbidez relativa | V | Avaliar alterações na transparência |
| TDS | ppm | Estimar sólidos totais dissolvidos |

A turbidez é apresentada pela tensão elétrica do
sensor. Nesta versão, não é utilizada uma conversão
validada para NTU.

## Pinagem do Arduino

| Componente | Pino |
|---|---|
| Sensor de turbidez | A0 |
| Sensor TDS | A1 |
| Sensor de pH | A2 |
| Sensor de temperatura | D2 |
| Botão | D3 |
| LCD SDA | A4 |
| LCD SCL | A5 |

## Funcionamento do protótipo

1. O usuário pressiona o botão físico.
2. O Arduino realiza a leitura dos sensores.
3. Os dados são processados.
4. A classificação experimental aparece no LCD.
5. Os resultados são enviados em formato JSON.
6. O site atualiza os indicadores automaticamente.
7. Após 15 segundos, o LCD retorna à tela inicial.

## Comunicação entre Arduino e site

A comunicação utiliza a Web Serial API,
permitindo receber os dados diretamente pela
conexão USB do Arduino.

A comunicação serial funciona na velocidade
de 9600 baud.

Exemplo de uma medição obtida durante os testes:

```json
{
  "medicao": 11,
  "temperatura": 23.75,
  "ph": 5.33,
  "turbidez_volts": 3.465,
  "tds": 176.88,
  "qualidade": "Intermediaria"
}
```

## Classificação experimental

O protótipo classifica as medições em três categorias:

- Boa
- Intermediária
- Crítica

Os critérios são provisórios e destinados à
demonstração acadêmica.

Não representam uma certificação oficial da
qualidade ou potabilidade da água.

## Estrutura do projeto

```text
RIObeirinhos/
├── arduino/
│   └── riobeirinhos/
│       └── riobeirinhos.ino
├── assets/
│   ├── agua.webp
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
├── arduino.js
└── README.md
```

## Como executar

### Site

1. Clone o repositório.
2. Abra a pasta no Visual Studio Code.
3. Utilize a extensão Live Server.
4. Abra o site no Google Chrome ou Microsoft Edge.

### Integração com o Arduino

1. Conecte o Arduino ao computador pelo USB.
2. Carregue o firmware do projeto, se necessário.
3. Feche o Monitor Serial do Arduino IDE.
4. Acesse a página de monitoramento.
5. Clique em Conectar Arduino.
6. Selecione a porta serial correspondente.
7. Pressione o botão físico do protótipo.
8. Aguarde a atualização dos indicadores.

O site deve ser acessado por HTTPS ou localhost.

## Diferenciais

- Integração entre hardware e software.
- Monitoramento experimental em tempo real.
- Informações apresentadas em linguagem acessível.
- Participação da comunidade.
- Educação e conscientização ambiental.
- Mapeamento de ocorrências ambientais.

## Próximas etapas

- Validação e calibração dos sensores.
- Aprimoramento da estabilidade das medições.
- Conversão de coordenadas em endereços.
- Implementação de um banco de dados compartilhado.
- Monitoramento remoto.
- Desenvolvimento de alertas automáticos.
- Implementação de mapa de calor.
- Análise de alterações por mediana móvel.
- Automação dos ciclos de coleta.

## Limitações

O RIObeirinhos é uma prova de conceito acadêmica.

As medições recebidas do Arduino são reais,
mas os sensores e critérios de classificação
ainda estão em processo de validação.

Os resultados não determinam se a água está
própria para consumo ou banho.

As medições e ocorrências são armazenadas
localmente no navegador e não são compartilhadas
automaticamente com outros dispositivos.

As ocorrências não são encaminhadas diretamente
aos órgãos ambientais.

## Desenvolvimento

Grupo 04 — Ciência da Computação e Design

CESAR School

Recife, Pernambuco — 2026

Tecnologia a favor do nosso rio.


## Documentação do projeto

A documentação abaixo apresenta as informações necessárias para compreender, montar e reproduzir o protótipo.

- [Artigo tutorial](docs/artigo-tutorial.md)
- [Esquemático eletrônico editável — Fritzing](docs/esquema-riobeirinho.fzz)
- [Código-fonte do Arduino](arduino/riobeirinhos/riobeirinhos.ino)

## Estrutura hidráulica

O protótipo utiliza um sistema de recirculação contínua da água, com dois compartimentos de medição.

```mermaid
flowchart TD
    A[Reservatório inferior] --> B[Bomba Soma SM-350]
    B --> C[Compartimento 1 - pH]
    C --> D[Compartimento 2 - TDS, temperatura e turbidez]
    D --> A
```

A separação dos sensores foi implementada para reduzir a interferência observada durante os testes.

## Monitoramento adaptativo

Como evolução futura, o RIObeirinhos propõe a utilização de uma linha de base adaptativa, construída a partir da mediana móvel das medições históricas de cada trecho do Rio Capibaribe.

Essa abordagem permitirá identificar alterações significativas em relação às condições habituais do rio, sem confundir estabilidade ambiental com ausência de poluição.

## Localização das ocorrências

A plataforma utiliza a API Geoapify para converter coordenadas geográficas em endereços aproximados.

O usuário pode obter sua localização pelo GPS ou selecionar e ajustar diretamente um ponto no mapa.


## Esquemático eletrônico

![Esquemático eletrônico do RIObeirinhos](docs/esquema-riobeirinho.png)

[Arquivo editável no Fritzing](docs/esquema-riobeirinho.fzz)