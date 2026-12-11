
# RIObeirinhos — Artigo tutorial

## 1. Introdução

O RIObeirinhos é um projeto acadêmico desenvolvido por estudantes de Ciência da Computação e Design da CESAR School, voltado ao monitoramento ambiental do Rio Capibaribe, em Recife, Pernambuco.

A solução integra sensores, Arduino e uma plataforma digital para monitorar parâmetros da água, identificar possíveis alterações ambientais e incentivar a participação da população.

Este tutorial apresenta as etapas necessárias para construir, configurar e utilizar o protótipo.

## 2. Materiais utilizados

| Componente | Quantidade |
|---|---|
| Arduino Uno R3 | 1 |
| Sensor de pH com módulo de leitura | 1 |
| Sensor de turbidez | 1 |
| Sensor TDS | 1 |
| Sensor de temperatura DS18B20 | 1 |
| Display LCD 16x2 I2C | 1 |
| Resistor de 4,7 kΩ | 1 |
| Botão Soprano BCS-10 | 1 |
| Bomba Soma SM-350 | 1 |
| Protoboard | 1 |
| Cabo USB | 1 |
| Reservatório de água | 1 |
| Recipientes de medição | 2 |
| Jumpers | Conforme necessário |
| Mangueiras e conexões | Conforme necessário |
| Materiais de vedação | Conforme necessário |

## 3. Montagem eletrônica

Realize as conexões com o Arduino desligado, seguindo o esquemático disponibilizado neste repositório.

### Pinagem

| Componente | Porta do Arduino |
|---|---|
| Sensor de turbidez | A0 |
| Sensor TDS | A1 |
| Sensor de pH | A2 |
| Sensor DS18B20 | D2 |
| Botão | D3 |
| LCD - SDA | A4 |
| LCD - SCL | A5 |

O sensor DS18B20 utiliza um resistor de 4,7 kΩ entre o pino de dados e a alimentação positiva.

O botão utiliza a configuração INPUT_PULLUP, com os contatos COM e NO conectados ao GND e ao pino D3.

O display LCD utiliza comunicação I2C, com endereço 0x27.

A alimentação dos módulos deve respeitar suas especificações. A bomba deve possuir alimentação independente do Arduino.

### Esquemático eletrônico

O projeto editável está disponível no formato Fritzing:

[Baixar esquemático (.fzz)](esquema-riobeirinho.fzz)

## 4. Montagem hidráulica

O protótipo utiliza um sistema de recirculação contínua da água.

O sistema é composto por um reservatório inferior, uma bomba e dois compartimentos de medição.

O funcionamento ocorre da seguinte maneira:

1. A bomba capta a água do reservatório inferior.
2. A água sobe pela mangueira até o primeiro compartimento.
3. O primeiro compartimento contém o sensor de pH.
4. A água desce por gravidade até o segundo compartimento.
5. O segundo compartimento contém os sensores de temperatura, turbidez e TDS.
6. A água retorna ao reservatório inferior.
7. O ciclo se repete.

### Fluxo da água

```mermaid
flowchart TD
    A[Reservatório inferior] --> B[Bomba Soma SM-350]
    B --> C[Compartimento 1: pH]
    C --> D[Compartimento 2: temperatura, TDS e turbidez]
    D --> A
```

### Separação dos sensores

Durante os testes, foram observadas instabilidades nas leituras quando os sensores de pH e TDS estavam imersos no mesmo recipiente.

Para reduzir essa interferência, a estrutura física foi modificada, separando os sensores em compartimentos diferentes.

Essa alteração proporcionou maior estabilidade durante os testes realizados pelo grupo, embora não garanta isolamento elétrico completo.

### Cuidados

- Manter os componentes eletrônicos protegidos da água.
- Verificar a vedação das conexões.
- Evitar o funcionamento da bomba sem água.
- Utilizar a bomba de acordo com as especificações do fabricante.
- Conservar a sonda de pH conforme as recomendações do fabricante.
- Testar a circulação da água antes de conectar os componentes eletrônicos.

## 5. Configuração do Arduino

Instale o Arduino IDE:

https://www.arduino.cc/en/software

### Bibliotecas utilizadas

- Wire
- LiquidCrystal_I2C
- OneWire
- DallasTemperature

As bibliotecas adicionais podem ser instaladas pelo gerenciador de bibliotecas do Arduino IDE.

### Carregamento do código

1. Conecte o Arduino ao computador pelo cabo USB.
2. Abra o código disponível em arduino/riobeirinhos/riobeirinhos.ino.
3. Selecione a placa Arduino Uno.
4. Selecione a porta serial correspondente.
5. Compile o código.
6. Envie o programa para o Arduino.

[Código completo do Arduino](../arduino/riobeirinhos/riobeirinhos.ino)

## 6. Parâmetros monitorados

| Parâmetro | Finalidade | Unidade |
|---|---|---|
| Temperatura | Identificar alterações térmicas | °C |
| pH | Avaliar acidez e alcalinidade | Escala de pH |
| Turbidez relativa | Identificar alterações na transparência | V |
| TDS | Estimar sólidos totais dissolvidos | ppm |

O código utiliza a mediana de múltiplas amostras para reduzir a influência de valores extremos.

O sensor TDS utiliza compensação baseada na temperatura medida.

A turbidez é apresentada pela tensão elétrica do sensor, pois a conversão para NTU ainda não foi validada.

Os valores de calibração são experimentais e devem ser ajustados para cada conjunto de sensores.

## 7. Funcionamento do protótipo

Ao iniciar, o display apresenta:

    RIObeirinhos
    Pressione botao

Ao pressionar o botão:

    Medindo...

Após a leitura dos sensores, o Arduino apresenta uma classificação experimental:

- Boa
- Intermediária
- Crítica

O resultado permanece durante 15 segundos. Em seguida, o display retorna à tela inicial.

Simultaneamente, o Arduino envia os dados ao computador em formato JSON, por comunicação serial a 9600 baud.

## 8. Integração com o site

A plataforma foi desenvolvida utilizando HTML, CSS e JavaScript.

A comunicação entre o Arduino e o navegador utiliza a Web Serial API.

### Como utilizar

1. Conecte o Arduino ao computador.
2. Feche o Monitor Serial do Arduino IDE.
3. Abra o site pelo Google Chrome ou Microsoft Edge.
4. Entre na página de monitoramento.
5. Clique em Conectar Arduino.
6. Selecione a porta serial correspondente.
7. Pressione o botão físico do protótipo.
8. Aguarde a atualização das informações.

Acesse:

https://gabrielabarradasborba.github.io/RIObeirinhos/

## 9. Participação cidadã

O RIObeirinhos também permite que a população registre ocorrências ambientais.

A plataforma oferece:

- Registro de ocorrências.
- Descrição de problemas ambientais.
- Anexo de fotografias.
- Localização por GPS.
- Seleção e ajuste da localização pelo mapa.
- Identificação de endereços por meio da API Geoapify.
- Informações sobre iniciativas ambientais e organizações.
- Orientações sobre preservação do rio.

A identificação de endereços depende de conexão com a internet e de uma chave Geoapify configurada para as origens autorizadas.

Os registros são armazenados localmente no navegador.

## 10. Monitoramento adaptativo

O diferencial proposto pelo RIObeirinhos consiste na identificação de alterações nas condições habituais do rio.

Em uma aplicação futura, medições periódicas permitirão construir um histórico ambiental de cada trecho monitorado.

A partir da mediana móvel das medições anteriores, será estabelecida uma linha de base adaptativa, também chamada de baseline.

Novas medições poderão ser comparadas com essa referência para identificar alterações significativas e possíveis episódios de poluição.

A referência histórica não substitui os critérios ambientais de qualidade da água. Uma condição habitual não significa necessariamente uma condição saudável.

Nesta versão do protótipo, a classificação utiliza limites experimentais fixos. A implementação da baseline adaptativa representa uma etapa futura do projeto.

## 11. Limitações

O RIObeirinhos é uma prova de conceito acadêmica.

Os sensores e critérios de classificação ainda necessitam de validação adicional.

Os resultados não certificam a potabilidade da água nem determinam sua segurança para banho ou consumo.

A comunicação entre o Arduino e o site ocorre por conexão USB.

O armazenamento compartilhado, o monitoramento remoto e os alertas automáticos representam etapas futuras do desenvolvimento.

As ocorrências registradas não são encaminhadas automaticamente aos órgãos ambientais.

## 12. Conclusão

O RIObeirinhos demonstra como sistemas embarcados, sensores ambientais e plataformas digitais podem contribuir para o monitoramento dos recursos hídricos.

O desenvolvimento do protótipo permitiu aplicar conhecimentos de programação, eletrônica e design, além de solucionar desafios relacionados à interferência entre sensores, circulação da água e comunicação entre hardware e software.

O projeto busca aproximar a população das informações ambientais e incentivar a participação coletiva na preservação do Rio Capibaribe.

---

Grupo 04 — Ciência da Computação e Design

CESAR School

Recife, Pernambuco — 2026
