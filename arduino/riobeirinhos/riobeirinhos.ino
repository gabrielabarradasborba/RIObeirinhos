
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

OneWire oneWire(ONE_WIRE_BUS);
DallasTemperature sensors(&oneWire);

// Calibracao do pH
// Preencher depois da calibracao fisica
float calibracao_ph7 = 0.0;
float calibracao_ph4 = 0.0;
float calibracao_ph10 = 0.0;

#define UTILIZAR_PH_10 false

// Resultados finais
float temperatura = NAN;
float ph = NAN;
float turbidez = NAN;
float tds = NAN;

// Controle do LCD e do botao
bool possuiMedicao = false;
bool tela = false;
bool estadoAnteriorBotao = HIGH;

unsigned long ultimaTrocaTela = 0;

const unsigned long intervaloTela = 3000;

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
// 3. LEITURA ANALOGICA COM MEDIANA
// ==========================================

float medirTensao(int pino) {

  float leituras[N_AMOSTRAS];

  // Descarta a primeira leitura apos trocar o pino
  analogRead(pino);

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

  float leituras[N_AMOSTRAS];

  for (int i = 0; i < N_AMOSTRAS; i++) {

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
    leituras, N_AMOSTRAS
  );
}

// ==========================================
// 5. SENSOR DE PH
// ==========================================

float medirPH() {

  float referenciaPH;
  float referenciaTensao;

  if (UTILIZAR_PH_10) {

    referenciaPH = 10.0;
    referenciaTensao = calibracao_ph10;

  } else {

    referenciaPH = 4.0;
    referenciaTensao = calibracao_ph4;
  }

  // Verifica se o sensor foi calibrado
  if (calibracao_ph7 <= 0.0 ||
      referenciaTensao <= 0.0 ||
      abs(calibracao_ph7 -
          referenciaTensao) < 0.0001) {

    return NAN;
  }

  float m = (7.0 - referenciaPH) /
            (calibracao_ph7 - referenciaTensao);

  float b = 7.0 - m * calibracao_ph7;

  float tensao = medirTensao(PH_PIN);

  float resultado = m * tensao + b;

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

  // Formula original do sensor
  // Ajuste para manter a escala original de 1023
  tensao = tensao * 1024.0 / 1023.0;

  float resultado;

  if (tensao < 2.5) {

    resultado = 3000.0;

  } else {

    resultado = -1120.4 * sq(tensao)
                + 5742.3 * tensao
                - 4352.9;
  }

  // Evita apresentar turbidez negativa
  if (resultado < 0) {
    resultado = 0;
  }

  return resultado;
}

// ==========================================
// 7. SENSOR TDS
// ==========================================

float medirTDS(float temp) {

  // A compensacao exige temperatura valida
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
// 8. EXIBICAO NO LCD
// ==========================================

void mostrarResultados() {

  lcd.clear();

  if (!tela) {

    // TELA 1: TEMPERATURA E PH

    lcd.setCursor(0, 0);
    lcd.print("Temp: ");

    if (isnan(temperatura)) {
      lcd.print("ERRO");
    } else {
      lcd.print(temperatura, 1);
      lcd.print(" C");
    }

    lcd.setCursor(0, 1);
    lcd.print("pH: ");

    if (isnan(ph)) {
      lcd.print("--");
    } else {
      lcd.print(ph, 2);
    }

  } else {

    // TELA 2: TURBIDEZ E TDS

    lcd.setCursor(0, 0);
    lcd.print("Turb: ");

    if (isnan(turbidez)) {
      lcd.print("ERRO");
    } else {
      lcd.print(turbidez, 0);
      lcd.print(" NTU");
    }

    lcd.setCursor(0, 1);
    lcd.print("TDS: ");

    if (isnan(tds)) {
      lcd.print("ERRO");
    } else {
      lcd.print(tds, 0);
      lcd.print(" ppm");
    }
  }
}

// ==========================================
// 9. ENVIO DOS DADOS EM JSON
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

  Serial.print(",\"turbidez\":");
  imprimirValor(turbidez, 2);

  Serial.print(",\"tds\":");
  imprimirValor(tds, 2);

  Serial.println("}");
}

// ==========================================
// 10. CICLO COMPLETO DE MEDICAO
// ==========================================

void realizarMedicao() {

  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("Medindo agua...");

  // Temperatura
  lcd.setCursor(0, 1);
  lcd.print("Temperatura     ");

  temperatura = medirTemperatura();

  // pH
  lcd.setCursor(0, 1);
  lcd.print("pH              ");

  ph = medirPH();

  // Turbidez
  lcd.setCursor(0, 1);
  lcd.print("Turbidez        ");

  turbidez = medirTurbidez();

  // TDS
  lcd.setCursor(0, 1);
  lcd.print("TDS             ");

  tds = medirTDS(temperatura);

  // Finalizacao
  numeroMedicao++;

  enviarDados();

  possuiMedicao = true;
  tela = false;

  mostrarResultados();

  ultimaTrocaTela = millis();
}

// ==========================================
// 11. CONFIGURACAO INICIAL
// ==========================================

void setup() {

  Serial.begin(9600);

  sensors.begin();

  pinMode(BOTAO, INPUT_PULLUP);
  pinMode(TURBIDEZ_PIN, INPUT);
  pinMode(TDS_PIN, INPUT);
  pinMode(PH_PIN, INPUT);

  lcd.init();
  lcd.backlight();
  lcd.clear();

  lcd.setCursor(0, 0);
  lcd.print("RIObeirinhos");

  lcd.setCursor(0, 1);
  lcd.print("Pressione botao");

  estadoAnteriorBotao = digitalRead(BOTAO);
}

// ==========================================
// 12. FUNCIONAMENTO PRINCIPAL
// ==========================================

void loop() {

  bool estadoBotao = digitalRead(BOTAO);

  // Detecta um novo clique
  if (estadoAnteriorBotao == HIGH &&
      estadoBotao == LOW) {

    // Debounce: evita cliques falsos
    delay(50);

    if (digitalRead(BOTAO) == LOW) {

      realizarMedicao();

      // Aguarda o usuario soltar o botao
      while (digitalRead(BOTAO) == LOW) {
        delay(10);
      }

      delay(50);
    }
  }

  estadoAnteriorBotao = digitalRead(BOTAO);

  // Alterna as telas a cada 3 segundos
  if (possuiMedicao &&
      millis() - ultimaTrocaTela >= intervaloTela) {

    tela = !tela;

    mostrarResultados();

    ultimaTrocaTela = millis();
  }
}
