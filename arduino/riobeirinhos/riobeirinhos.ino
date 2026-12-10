#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <OneWire.h>
#include <DallasTemperature.h>

// ==========================================
// 1. CONFIGURACOES
// ==========================================

LiquidCrystal_I2C lcd(0x27, 16, 2);

#define ONE_WIRE_BUS 2
#define BOTAO 3
#define TURBIDEZ_PIN A0
#define TDS_PIN A1
#define PH_PIN A2

#define VREF 5.0
#define N_AMOSTRAS 11

#define CLASSIFICACAO_EXPERIMENTAL true
#define MODO_DIAGNOSTICO true

OneWire oneWire(ONE_WIRE_BUS);
DallasTemperature sensors(&oneWire);

// Calibracao do pH
const float PH_SLOPE = -6.64;
const float PH_OFFSET = 23.60;

// Referencias experimentais da turbidez
const float TURBIDEZ_REFERENCIA = 3.735;
const float TURBIDEZ_LIMITE_BOA = 3.50;
const float TURBIDEZ_LIMITE_CRITICA = 2.00;

// Resultados das medicoes
float temperatura = NAN;
float ph = NAN;
float turbidez = NAN;
float tds = NAN;

// Controle do botao
bool estadoAnteriorBotao = HIGH;
bool estadoEstavelBotao = HIGH;

unsigned long ultimoDebounce = 0;
const unsigned long tempoDebounce = 50;

// Controle da tela
bool exibindoResultado = false;

unsigned long inicioResultado = 0;
const unsigned long tempoResultado = 15000;

// Contador de medicoes
unsigned long numeroMedicao = 0;

// ==========================================
// 2. CALCULO DA MEDIANA
// ==========================================

float calcularMediana(float valores[], int tamanho) {

  for (int i = 0; i < tamanho - 1; i++) {

    for (int j = i + 1; j < tamanho; j++) {

      if (valores[i] > valores[j]) {

        float temp = valores[i];
        valores[i] = valores[j];
        valores[j] = temp;
      }
    }
  }

  if (tamanho % 2 == 1) {
    return valores[tamanho / 2];
  }

  return (valores[tamanho / 2 - 1] +
          valores[tamanho / 2]) / 2.0;
}

// ==========================================
// 3. LEITURA ANALOGICA
// ==========================================

float medirTensao(int pino) {

  float leituras[N_AMOSTRAS];

  // Descarta a primeira leitura
  analogRead(pino);

  delay(10);

  for (int i = 0; i < N_AMOSTRAS; i++) {

    leituras[i] = analogRead(pino);

    delay(40);
  }

  float mediana = calcularMediana(
    leituras, N_AMOSTRAS
  );

  return mediana * VREF / 1024.0;
}

// ==========================================
// 4. SENSOR DE TEMPERATURA
// ==========================================

float medirTemperatura() {

  const int amostrasTemperatura = 3;

  float leituras[amostrasTemperatura];

  for (int i = 0; i < amostrasTemperatura; i++) {

    sensors.requestTemperatures();

    float valor = sensors.getTempCByIndex(0);

    if (valor == DEVICE_DISCONNECTED_C ||
        valor < -55.0 ||
        valor > 125.0 ||
        isnan(valor)) {

      return NAN;
    }

    leituras[i] = valor;
  }

  return calcularMediana(
    leituras, amostrasTemperatura
  );
}

// ==========================================
// 5. SENSOR DE PH
// ==========================================

float medirPH() {

  float tensao = medirTensao(PH_PIN);

  tensao = tensao * 1024.0 / 1023.0;

  float resultado =
    PH_SLOPE * tensao + PH_OFFSET;

  if (resultado < 0 || resultado > 14) {
    return NAN;
  }

  return resultado;
}

// ==========================================
// 6. SENSOR DE TURBIDEZ
// ==========================================

float medirTurbidez() {

  float tensao = medirTensao(TURBIDEZ_PIN);

  tensao = tensao * 1024.0 / 1023.0;

  // Referencia de agua limpa: 3.735 V
  // Classificacao experimental por tensao
  // Nao utiliza conversao para NTU

  return tensao;
}

// ==========================================
// 7. SENSOR TDS
// ==========================================

float medirTDS(float temp) {

  if (isnan(temp)) {
    return NAN;
  }

  float tensao = medirTensao(TDS_PIN);

  float coeficienteCompensacao =
    1.0 + 0.02 * (temp - 25.0);

  if (coeficienteCompensacao <= 0) {
    return NAN;
  }

  float tensaoCompensada =
    tensao / coeficienteCompensacao;

  float resultado =
    (133.42 * pow(tensaoCompensada, 3)
    - 255.86 * sq(tensaoCompensada)
    + 857.39 * tensaoCompensada) * 0.5;

  return resultado;
}

// ==========================================
// 8. CLASSIFICACAO EXPERIMENTAL
// ==========================================

const char* classificarQualidade() {

  // Verifica se as medicoes sao validas

  if (isnan(temperatura) ||
      isnan(ph) ||
      isnan(turbidez) ||
      isnan(tds) ||
      isinf(temperatura) ||
      isinf(ph) ||
      isinf(turbidez) ||
      isinf(tds)) {

    return "Dados invalidos";
  }

  if (!CLASSIFICACAO_EXPERIMENTAL) {
    return "Nao avaliada";
  }

  // Qualidade critica

  if (ph < 5.0 ||
      ph > 10.0 ||
      turbidez < TURBIDEZ_LIMITE_CRITICA ||
      tds > 1000.0) {

    return "Critica";
  }

  // Qualidade intermediaria

  if (ph < 6.0 ||
      ph > 9.0 ||
      turbidez < TURBIDEZ_LIMITE_BOA ||
      tds > 500.0) {

    return "Intermediaria";
  }

  // Qualidade boa

  return "Boa";
}

// ==========================================
// 9. TELA INICIAL
// ==========================================

void mostrarTelaInicial() {

  lcd.clear();

  lcd.setCursor(0, 0);
  lcd.print("RIObeirinhos");

  lcd.setCursor(0, 1);
  lcd.print("Pressione botao");

  exibindoResultado = false;
}

// ==========================================
// 10. TELA DE MEDICAO
// ==========================================

void mostrarTelaMedicao() {

  lcd.clear();

  lcd.setCursor(0, 0);
  lcd.print("Medindo...");
}

// ==========================================
// 11. TELA DE RESULTADO
// ==========================================

void mostrarResultados() {

  lcd.clear();

  lcd.setCursor(0, 0);
  lcd.print("Qualidade:");

  lcd.setCursor(0, 1);
  lcd.print(classificarQualidade());

  exibindoResultado = true;

  inicioResultado = millis();
}

// ==========================================
// 12. ENVIO DOS DADOS EM JSON
// ==========================================

void imprimirValor(float valor, int casas) {

  if (isnan(valor) || isinf(valor)) {

    Serial.print("null");

  } else {

    Serial.print(valor, casas);
  }
}

void enviarDados() {

  Serial.print("{\"medicao\":");
  Serial.print(numeroMedicao);

  Serial.print(",\"temperatura\":");
  imprimirValor(temperatura, 2);

  Serial.print(",\"ph\":");
  imprimirValor(ph, 2);

  Serial.print(",\"turbidez_volts\":");
  imprimirValor(turbidez, 3);

  Serial.print(",\"tds\":");
  imprimirValor(tds, 2);

  Serial.print(",\"qualidade\":\"");
  Serial.print(classificarQualidade());
  Serial.print("\"");

  Serial.println("}");

  Serial.flush();
}

// ==========================================
// 13. CICLO COMPLETO DE MEDICAO
// ==========================================

void realizarMedicao() {

  if (MODO_DIAGNOSTICO) {
    Serial.println(F("Iniciando medicao"));
  }

  mostrarTelaMedicao();

  // Temperatura

  if (MODO_DIAGNOSTICO) {
    Serial.println(F("Medindo temperatura"));
  }

  temperatura = medirTemperatura();

  // pH

  if (MODO_DIAGNOSTICO) {
    Serial.println(F("Medindo pH"));
  }

  ph = medirPH();

  // Turbidez

  if (MODO_DIAGNOSTICO) {
    Serial.println(F("Medindo turbidez"));
  }

  turbidez = medirTurbidez();

  // TDS

  if (MODO_DIAGNOSTICO) {
    Serial.println(F("Medindo TDS"));
  }

  tds = medirTDS(temperatura);

  // Finalizacao

  numeroMedicao++;

  enviarDados();

  mostrarResultados();

  if (MODO_DIAGNOSTICO) {
    Serial.println(F("Medicao concluida"));
  }
}

// ==========================================
// 14. CONFIGURACAO INICIAL
// ==========================================

void setup() {

  Serial.begin(9600);

  delay(500);

  if (MODO_DIAGNOSTICO) {
    Serial.println(F("RIObeirinhos iniciado"));
  }

  pinMode(BOTAO, INPUT_PULLUP);

  pinMode(TURBIDEZ_PIN, INPUT);
  pinMode(TDS_PIN, INPUT);
  pinMode(PH_PIN, INPUT);

  if (MODO_DIAGNOSTICO) {
    Serial.println(F("Iniciando DS18B20"));
  }

  sensors.begin();

  sensors.setResolution(10);

  if (MODO_DIAGNOSTICO) {
    Serial.println(F("Iniciando LCD"));
  }

  Wire.begin();

  lcd.init();

  lcd.backlight();

  mostrarTelaInicial();

  estadoAnteriorBotao = digitalRead(BOTAO);

  estadoEstavelBotao = estadoAnteriorBotao;

  if (MODO_DIAGNOSTICO) {
    Serial.println(F("Sistema pronto"));
  }
}

// ==========================================
// 15. FUNCIONAMENTO PRINCIPAL
// ==========================================

void loop() {

  bool estadoBotao = digitalRead(BOTAO);

  // Retorna a tela inicial apos 15 segundos

  if (exibindoResultado &&
      millis() - inicioResultado >= tempoResultado) {

    mostrarTelaInicial();
  }

  // Debounce sem travar o Arduino

  if (estadoBotao != estadoAnteriorBotao) {

    ultimoDebounce = millis();
  }

  if (millis() - ultimoDebounce >= tempoDebounce) {

    if (estadoBotao != estadoEstavelBotao) {

      estadoEstavelBotao = estadoBotao;

      if (estadoEstavelBotao == LOW &&
          !exibindoResultado) {

        realizarMedicao();
      }
    }
  }

  estadoAnteriorBotao = estadoBotao;
}