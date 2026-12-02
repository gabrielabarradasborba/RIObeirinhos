
// Fonte de dados demonstrativos.
// Futuramente, os dados serão recebidos dos sensores
// por meio de uma API ou banco de dados.

async function obterMedicoes() {

    return {
        temperatura: 27.4,
        ph: 7.2,
        turbidez: 42,
        condutividade: 380,
        simulado: true
    };

}

// ==============================
// ALERTAS DEMONSTRATIVOS
// ==============================

const alertas = [

    {
        id: 1,
        titulo: "Aumento da turbidez",
        sensor: "Turbidez",
        prioridade: "alta",
        descricao:
            "Exemplo de aumento significativo da quantidade de partículas em suspensão na água.",
        origem: "Simulação de alerta automático"
    },

    {
        id: 2,
        titulo: "Alteração na condutividade",
        sensor: "Condutividade",
        prioridade: "media",
        descricao:
            "Exemplo de mudança na concentração de substâncias iônicas dissolvidas na água.",
        origem: "Simulação de alerta automático"
    },

    {
        id: 3,
        titulo: "Variação de temperatura",
        sensor: "Temperatura",
        prioridade: "baixa",
        descricao:
            "Exemplo de variação na temperatura da água que merece acompanhamento.",
        origem: "Simulação de alerta automático"
    }

];
