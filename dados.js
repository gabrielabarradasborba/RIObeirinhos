// ==========================================
// RIOBEIRINHOS - FONTE DE DADOS
// ==========================================

const CHAVE_MEDICAO =
    "riobeirinhos_ultima_medicao";

// ==========================================
// 1. OBTER MEDICOES REAIS
// ==========================================

async function obterMedicoes() {

    try {

        const registro = localStorage.getItem(
            CHAVE_MEDICAO
        );

        if (registro) {

            const dados = JSON.parse(registro);

            if (dados && dados.origem === "Arduino") {

                return dados;

            }
        }

    } catch (erro) {

        console.error(
            "Erro ao recuperar medição:",
            erro
        );
    }

    // Nenhuma medicao recebida

    return {

        medicao: null,

        temperatura: null,

        ph: null,

        turbidez_volts: null,

        tds: null,

        qualidade: null,

        data: null,

        origem: null,

        simulado: false

    };
}

// ==========================================
// 2. ALERTAS DEMONSTRATIVOS
// ==========================================

const alertas = [

    {
        id: 1,

        titulo: "Aumento da turbidez",

        sensor: "Turbidez relativa",

        prioridade: "alta",

        descricao:
            "Exemplo de aumento significativo da " +
            "quantidade de partículas em suspensão na água.",

        origem: "Simulação de alerta automático"
    },

    {
        id: 2,

        titulo: "Alteração nos sólidos dissolvidos",

        sensor: "TDS",

        prioridade: "media",

        descricao:
            "Exemplo de mudança na concentração " +
            "de substâncias dissolvidas na água.",

        origem: "Simulação de alerta automático"
    },

    {
        id: 3,

        titulo: "Variação de temperatura",

        sensor: "Temperatura",

        prioridade: "baixa",

        descricao:
            "Exemplo de variação na temperatura " +
            "da água que merece acompanhamento.",

        origem: "Simulação de alerta automático"
    }

];