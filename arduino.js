// ==========================================
// RIOBEIRINHOS - COMUNICACAO COM ARDUINO
// ==========================================

let portaArduino = null;
let leitorArduino = null;
let arduinoConectado = false;
let desconectandoArduino = false;

// ==========================================
// 1. CONECTAR ARDUINO
// ==========================================

async function conectarArduino() {

    const status = document.getElementById("status-arduino");
    const conectar = document.getElementById("conectar-arduino");
    const desconectar = document.getElementById("desconectar-arduino");

    if (!("serial" in navigator)) {

        status.textContent =
            "Utilize o Google Chrome ou Microsoft Edge.";

        return;
    }

    if (arduinoConectado) return;

    conectar.disabled = true;

    try {

        portaArduino = await navigator.serial.requestPort();

        await portaArduino.open({
            baudRate: 9600
        });

        arduinoConectado = true;

        desconectar.disabled = false;

        status.textContent =
            "Arduino conectado. Pressione o botão do protótipo.";

        status.className = "status-conexao conectado";

        await lerArduino();

    } catch (erro) {

        console.error("Erro de conexão:", erro);

        arduinoConectado = false;

        if (portaArduino) {

            try {
                await portaArduino.close();
            } catch (_) {}

            portaArduino = null;
        }

        status.textContent =
            "Não foi possível conectar. Verifique o USB " +
            "e feche o Monitor Serial do Arduino IDE.";

        status.className = "status-conexao desconectado";

        conectar.disabled = false;
        desconectar.disabled = true;
    }
}

// ==========================================
// 2. RECEBER DADOS DO ARDUINO
// ==========================================

async function lerArduino() {

    let buffer = "";

    const decoder = new TextDecoder();

    try {

        leitorArduino = portaArduino.readable.getReader();

        while (arduinoConectado) {

            const { value, done } =
                await leitorArduino.read();

            if (done) break;

            if (value) {

                buffer += decoder.decode(value, {
                    stream: true
                });

                const linhas = buffer.split("\n");

                buffer = linhas.pop();

                for (const linha of linhas) {

                    processarDadosArduino(linha);
                }

                if (buffer.length > 4096) {
                    buffer = "";
                }
            }
        }

    } catch (erro) {

        if (!desconectandoArduino) {
            console.error("Erro de leitura:", erro);
        }

    } finally {

        if (leitorArduino) {

            leitorArduino.releaseLock();

            leitorArduino = null;
        }

        arduinoConectado = false;

        if (portaArduino) {

            try {
                await portaArduino.close();
            } catch (_) {}

            portaArduino = null;
        }

        desconectandoArduino = false;

        atualizarStatusDesconectado();
    }
}

// ==========================================
// 3. PROCESSAR JSON
// ==========================================

function processarDadosArduino(linha) {

    linha = linha.trim();

    // Ignora mensagens de diagnostico

    if (!linha.startsWith("{")) {

        if (linha === "Iniciando medicao") {

            const status =
                document.getElementById("status-arduino");

            if (status) {
                status.textContent = "Realizando medição...";
            }
        }

        return;
    }

    try {

        const dados = JSON.parse(linha);

        const campos = [
            "temperatura",
            "ph",
            "turbidez_volts",
            "tds"
        ];

        const dadosValidos =

            Number.isInteger(dados.medicao) &&

            campos.every(campo =>

                Object.prototype.hasOwnProperty.call(
                    dados, campo
                ) &&

                (
                    dados[campo] === null ||
                    Number.isFinite(dados[campo])
                )
            );

        if (!dadosValidos) return;

        const medicao = {

            medicao: dados.medicao,

            temperatura: dados.temperatura,

            ph: dados.ph,

            turbidez_volts: dados.turbidez_volts,

            tds: dados.tds,

            qualidade: dados.qualidade,

            data: new Date().toISOString(),

            origem: "Arduino",

            simulado: false

        };

        // Registra a ultima medicao no navegador

        try {

            localStorage.setItem(
                "riobeirinhos_ultima_medicao",
                JSON.stringify(medicao)
            );

        } catch (erro) {
            console.warn("Armazenamento indisponível.");
        }

        // Atualiza os indicadores do site

        if (typeof atualizarMedicoes === "function") {

            atualizarMedicoes(medicao);
        }

        const status =
            document.getElementById("status-arduino");

        if (status) {

            status.textContent =
                "Arduino conectado — medição recebida.";

            status.className = "status-conexao conectado";
        }

        console.log("Medição recebida:", medicao);

    } catch (erro) {

        console.warn("Dados inválidos:", linha);
    }
}

// ==========================================
// 4. DESCONECTAR ARDUINO
// ==========================================

async function desconectarArduino() {

    desconectandoArduino = true;
    arduinoConectado = false;

    const botao =
        document.getElementById("desconectar-arduino");

    if (botao) {
        botao.disabled = true;
    }

    if (leitorArduino) {

        try {
            await leitorArduino.cancel();
        } catch (erro) {
            console.error(erro);
        }
    }
}

// ==========================================
// 5. STATUS DA CONEXAO
// ==========================================

function atualizarStatusDesconectado() {

    const status =
        document.getElementById("status-arduino");

    const conectar =
        document.getElementById("conectar-arduino");

    const desconectar =
        document.getElementById("desconectar-arduino");

    if (status) {

        status.textContent = "Arduino desconectado.";

        status.className = "status-conexao desconectado";
    }

    if (conectar) {
        conectar.disabled = false;
    }

    if (desconectar) {
        desconectar.disabled = true;
    }
}

// ==========================================
// 6. INICIALIZACAO
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const conectar =
        document.getElementById("conectar-arduino");

    const desconectar =
        document.getElementById("desconectar-arduino");

    if (conectar) {

        conectar.addEventListener(
            "click",
            conectarArduino
        );
    }

    if (desconectar) {

        desconectar.addEventListener(
            "click",
            desconectarArduino
        );

        desconectar.disabled = true;
    }

});